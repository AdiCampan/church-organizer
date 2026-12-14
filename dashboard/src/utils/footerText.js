// Texto del pie de pagina segun la instancia desplegada. El texto por defecto
// ("Media EbenEzer Castellon") es de EbenEzer; Betel Dej no lleva sufijo.
export const BETEL_DEJ_PROJECT_ID = 'church-teams-8ea48';

export function footerSuffix(projectId, override, fallback) {
    if (typeof override === 'string' && override.trim() !== '') return override.trim();
    if (projectId === BETEL_DEJ_PROJECT_ID) return '';
    return fallback || '';
}

export function footerLine({ year, versionLabel, version, suffix }) {
    const base = `© ${year} ChurchTeams. ${versionLabel} ${version}`;
    return suffix ? `${base}- ${suffix}` : base;
}
