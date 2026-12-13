import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import { familyForWeight } from './tokens';

// Text de la app: aplica Albert Sans según el peso, salvo que el estilo ya fije una familia
// (los títulos usan Zilla Slab). En Android hay que elegir la familia, no el fontWeight.
const Text = React.forwardRef(function Text({ style, ...props }, ref) {
  const flat = StyleSheet.flatten(style) || {};
  if (flat.fontFamily) return <RNText ref={ref} style={style} {...props} />;
  const { fontWeight, ...rest } = flat;
  return <RNText ref={ref} style={[rest, { fontFamily: familyForWeight(fontWeight) }]} {...props} />;
});

export default Text;
