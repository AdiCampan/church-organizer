import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, getDocs, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Megaphone, Plus, Trash2, Edit2, Users, Send, Bell, Clock, Info, AlertTriangle, MessageSquare, X, RotateCcw } from 'lucide-react';
import { useLanguage } from '../useLanguage';


const Announcements = () => {
    const { t, language } = useLanguage();
    const [posts, setPosts] = useState([]);

    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        details: '',
        targetTeamId: 'all',
        type: 'announcement'
    });

    useEffect(() => {
        // Fetch teams for the dropdown
        const fetchTeams = async () => {
            const snapshot = await getDocs(collection(db, 'teams'));
            setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        };
        fetchTeams();

        // Subscribe to announcements
        const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.content) return;

        try {
            if (editingId) {
                // Update existing document
                await updateDoc(doc(db, 'announcements', editingId), {
                    ...formData,
                    updatedAt: serverTimestamp()
                });
            } else {
                // Create new document
                await addDoc(collection(db, 'announcements'), {
                    ...formData,
                    authorId: auth.currentUser?.uid,
                    authorName: auth.currentUser?.email?.split('@')[0] || 'Admin',
                    createdAt: serverTimestamp()
                });
            }
            closeModal();
        } catch (err) {
            console.error("Error creating/updating post:", err);
            alert(t('errorPublishing'));
        }

    };

    const buildPostFormData = (post) => ({
            title: post.title,
            content: post.content,
            details: post.details || '',
            targetTeamId: post.targetTeamId || 'all',
            type: post.type || 'announcement'
    });

    const handleEdit = (post) => {
        setEditingId(post.id);
        setFormData(buildPostFormData(post));
        setShowAddModal(true);
    };

    const handleForward = (post) => {
        setEditingId(null); // Ensure it's a new post
        setFormData(buildPostFormData(post));
        setShowAddModal(true);
    };

    const closeModal = () => {
        setShowAddModal(false);
        setEditingId(null);
        setFormData({ title: '', content: '', details: '', targetTeamId: 'all', type: 'announcement' });
    };

    const handleDelete = async (id) => {
        if (!window.confirm(t('confirmDeleteAnnouncement'))) return;

        try {
            await deleteDoc(doc(db, 'announcements', id));
        } catch (err) {
            console.error(err);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'alert': return <AlertTriangle size={18} color="#B3262E" />;
            case 'important': return <Bell size={18} color="#B7791F" />;
            default: return <Info size={18} color="#1F6FB8" />;
        }
    };

    const getTargetLabel = (id) => {
        if (id === 'all') return t('everyone');

        const team = teams.find(t => t.id === id);
        return team ? team.name : t('team');
    };


    return (
        <div className="page">
            <div style={styles.header}>
                <div>
                    <h1>{t('wallTitle')}</h1>
                    <p style={{ color: '#566075' }}>{t('wallDescription')}</p>
                </div>
                <button className="btn-primary" onClick={() => setShowAddModal(true)} style={styles.addBtn}>
                    <Plus size={18} /> {t('newAnnouncement')}
                </button>
            </div>

            <div style={styles.feed}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>{t('loadingAnnouncements')}</div>
                ) : posts.length === 0 ? (

                    <div className="card" style={styles.emptyCard}>
                        <Megaphone size={40} color="#DDE2EA" />
                        <p style={{ color: '#6B7588', marginTop: '12px' }}>{t('noAnnouncementsWall')}</p>
                    </div>

                ) : (
                    posts.map(post => (
                        <div key={post.id} className="card" style={styles.postCard}>
                            <div style={styles.postHeader}>
                                <div style={styles.postMeta}>
                                    <div style={styles.typeIcon}>{getIcon(post.type)}</div>
                                    <div>
                                        <h3 style={styles.postTitle}>{post.title}</h3>
                                        <div style={styles.postSubMeta}>
                                            <span style={styles.author}>{post.authorName}</span>
                                            <span style={styles.dot}>•</span>
                                            <span style={styles.teamTag}>
                                                <Users size={12} /> {getTargetLabel(post.targetTeamId)}
                                            </span>
                                            <span style={styles.dot}>•</span>
                                            <span style={styles.date}>
                                                {post.createdAt?.toDate().toLocaleDateString(language === 'ro' ? 'ro-RO' : (language === 'en' ? 'en-US' : 'es-ES'), { day: 'numeric', month: 'short' })}
                                            </span>

                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button onClick={() => handleForward(post)} style={styles.actionBtn} title={t('forward')}>
                                        <RotateCcw size={16} />
                                    </button>
                                    <button onClick={() => handleEdit(post)} style={styles.actionBtn} title={t('edit')}>
                                        <Edit2 size={16} />
                                    </button>
                                    <button onClick={() => handleDelete(post.id)} style={styles.deleteBtn} title={t('delete')}>
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <div style={styles.postContent}>
                                {post.content}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {
                showAddModal && (
                    <div style={styles.modalOverlay}>
                        <div className="card" style={styles.modal}>
                            <div style={styles.modalHeader}>
                                <h2>{editingId ? t('editAnnouncement') : t('createAnnouncement')}</h2>
                                <button onClick={closeModal} style={styles.closeBtn}><X size={24} /></button>
                            </div>

                            <form onSubmit={handleSubmit} style={styles.form}>
                                <div style={styles.inputGroup}>
                                    <label>{t('messageTitle')}</label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        placeholder={t('messageTitlePlaceholder')}
                                        required
                                        style={styles.input}
                                    />
                                </div>


                                <div style={styles.formRow}>
                                    <div style={styles.inputGroup}>
                                        <label>{t('targetAudience')}</label>
                                        <select
                                            value={formData.targetTeamId}
                                            onChange={e => setFormData({ ...formData, targetTeamId: e.target.value })}
                                            style={styles.input}
                                        >
                                            <option value="all">{t('allTeams')}</option>

                                            {teams.map(team => (
                                                <option key={team.id} value={team.id}>{team.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div style={styles.inputGroup}>
                                        <label>{t('announcementType')}</label>
                                        <select
                                            value={formData.type}
                                            onChange={e => setFormData({ ...formData, type: e.target.value })}
                                            style={styles.input}
                                        >
                                            <option value="announcement">{t('general')}</option>
                                            <option value="important">{t('important')}</option>
                                            <option value="alert">{t('urgent')}</option>
                                        </select>
                                    </div>

                                </div>

                                <div style={styles.inputGroup}>
                                    <label>{t('message')}</label>
                                    <textarea
                                        value={formData.content}
                                        onChange={e => setFormData({ ...formData, content: e.target.value })}
                                        placeholder={t('messagePlaceholder')}
                                        required
                                        style={{ ...styles.input, minHeight: '120px' }}
                                    />
                                </div>


                                <div style={styles.modalFooter}>
                                    <button type="submit" className="btn-primary" style={styles.sendBtn}>
                                        <Send size={18} /> {editingId ? t('save_changes') : t('publishMessage')}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

// No custom X component needed as it is already imported from lucide-react


const styles = {
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' },
    addBtn: { display: 'flex', alignItems: 'center', gap: '8px' },
    feed: { maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '20px' },
    emptyCard: { textAlign: 'center', padding: '60px', border: '2px dashed #DDE2EA' },
    postCard: { padding: '24px' },
    postHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' },
    postMeta: { display: 'flex', gap: '16px' },
    typeIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#F7F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    postTitle: { margin: 0, fontSize: '18px', fontWeight: '700', color: '#1D2230' },
    postSubMeta: { display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '12px', color: '#566075' },
    teamTag: { display: 'flex', alignItems: 'center', gap: '4px', color: '#1F6FB8', fontWeight: '600', backgroundColor: '#E3EEF9', padding: '2px 8px', borderRadius: '4px' },
    dot: { color: '#C5CCD8' },
    postContent: { fontSize: '15px', color: '#3E4960', lineHeight: '1.6', whiteSpace: 'pre-wrap' },
    postDetails: { marginTop: '12px', padding: '12px', backgroundColor: '#F7F9FC', borderRadius: '8px', fontSize: '14px', color: '#566075', whiteSpace: 'pre-wrap' },
    deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#B3262E' },
    actionBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#566075' },

    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 },
    modal: { width: '90%', maxWidth: '600px', padding: '32px' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#566075' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    input: { padding: '12px', borderRadius: '10px', border: '1px solid #DDE2EA', outline: 'none', fontSize: '14px' },
    modalFooter: { marginTop: '12px', display: 'flex', justifyContent: 'flex-end' },
    sendBtn: { display: 'flex', alignItems: 'center', gap: '8px' }
};

export default Announcements;
