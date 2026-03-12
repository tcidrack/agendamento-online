// ─────────────────────────────────────────────────────────────────────────────
// ESTILOS GLOBAIS
// Injeta CSS base + variáveis dinâmicas de cor via <style>
// ─────────────────────────────────────────────────────────────────────────────

export default function GlobalStyles({ accent, primary }) {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Outfit:wght@300;400;500;600;700&display=swap');

      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      html { scroll-behavior: smooth; }
      body {
        font-family: 'Outfit', sans-serif;
        background: #08080f;
        color: #e8e4dc;
        -webkit-font-smoothing: antialiased;
      }

      ::-webkit-scrollbar { width: 3px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: ${accent}66; border-radius: 2px; }

      .serif { font-family: 'Cormorant Garamond', Georgia, serif; }

      input, textarea, select {
        outline: none;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.1);
        color: #e8e4dc;
        border-radius: 10px;
        padding: 11px 15px;
        font-family: 'Outfit', sans-serif;
        font-size: 14px;
        transition: border-color 0.2s, background 0.2s;
        width: 100%;
      }
      input:focus, textarea:focus {
        border-color: ${accent};
        background: rgba(255,255,255,0.07);
      }
      input[type="color"] { padding: 4px; cursor: pointer; height: 42px; }

      button { cursor: pointer; font-family: 'Outfit', sans-serif; transition: opacity 0.15s, transform 0.15s; }
      button:active { transform: scale(0.97); }

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }

      .fu { animation: fadeUp 0.38s ease both; }
      .fi { animation: fadeIn 0.3s ease both; }

      .gold-text {
        background: linear-gradient(135deg, ${accent}, ${accent}cc, ${accent});
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    `}</style>
  );
}
