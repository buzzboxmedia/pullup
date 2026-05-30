// Tiny shared UI kit for Pull Up. Intentionally minimal — an MVP a teen will iterate on.
import { forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type TextInputProps,
  type ViewProps,
} from 'react-native';

import Colors, { Brand } from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export function useTheme() {
  const scheme = useColorScheme() ?? 'light';
  return Colors[scheme];
}

/** Full-screen padded container that respects the theme background. */
export function Screen({ style, ...props }: ViewProps) {
  const t = useTheme();
  return <View style={[styles.screen, { backgroundColor: t.background }, style]} {...props} />;
}

export function Title({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.title, { color: t.text }]}>{children}</Text>;
}

export function Subtitle({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.subtitle, { color: t.muted }]}>{children}</Text>;
}

type ButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'down' | 'next' | 'ghost';
  loading?: boolean;
};

export function Button({ label, variant = 'primary', loading, disabled, style, ...props }: ButtonProps) {
  const bg =
    variant === 'down'
      ? Brand.down
      : variant === 'next'
        ? Brand.nextTime
        : variant === 'ghost'
          ? 'transparent'
          : Brand.brand;
  const fg = variant === 'ghost' ? Brand.brand : '#fff';

  return (
    <Pressable
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: pressed || disabled ? 0.7 : 1 },
        variant === 'ghost' && styles.ghost,
        style as object,
      ]}
      {...props}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export const Input = forwardRef<TextInput, TextInputProps>(function Input(props, ref) {
  const t = useTheme();
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={t.muted}
      style={[styles.input, { color: t.text, backgroundColor: t.card, borderColor: t.border }]}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 20, gap: 16 },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 22 },
  button: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  ghost: { borderWidth: 0 },
  buttonLabel: { fontSize: 17, fontWeight: '700' },
  input: {
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 17,
  },
});
