import type { StrengthResult } from "../utils/passwordStrength";

interface Props {
  result: StrengthResult;
}

export default function PasswordStrength({ result }: Props) {
  if (!result.label) return null;

  const pct = ((result.score + 1) / 5) * 100;

  return (
    <div style={{ marginTop: 6 }}>
      <div style={{
        height: 3,
        borderRadius: 2,
        background: "#e5e5e0",
        overflow: "hidden",
      }}>
        <div style={{
          width: `${pct}%`,
          height: "100%",
          background: result.color,
          borderRadius: 2,
          transition: "all 0.25s ease",
        }} />
      </div>
      <div style={{
        fontSize: 11,
        color: result.color,
        marginTop: 3,
        fontWeight: 500,
      }}>
        {result.label}
      </div>
    </div>
  );
}
