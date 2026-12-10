// Piezas de MathML para que las formulas se vean como del editor de ecuaciones
export const I = ({ children }) => <mi>{children}</mi>;
export const N = ({ children }) => <mn>{children}</mn>;
export const O = ({ children }) => <mo>{children}</mo>;
export const T = ({ children }) => <mtext>{[].concat(children).join("").replace(/ /g, "\u00a0")}</mtext>;
export const Sp = ({ w = "0.6em" }) => <mspace width={w} />;
export const R = ({ children }) => <mrow>{children}</mrow>;
export const Sub = ({ b, s }) => (
  <msub>
    {typeof b === "string" ? <mi>{b}</mi> : b}
    {typeof s === "string" ? <mi>{s}</mi> : s}
  </msub>
);
export const Fr = ({ n, d }) => (
  <mfrac>
    <mrow>{n}</mrow>
    <mrow>{d}</mrow>
  </mfrac>
);
export const Bar = ({ x }) => (
  <mover accent="true">
    <mi>{x}</mi>
    <mo>‾</mo>
  </mover>
);
export const Sum = () => (
  <munderover>
    <mo movablelimits="false">∑</mo>
    <mrow>
      <mi>j</mi>
      <mo>=</mo>
      <mn>1</mn>
    </mrow>
    <mi>n</mi>
  </munderover>
);
export const M = ({ children, size, display = "inline" }) => (
  <math display={display} className={size}>
    {children}
  </math>
);

// "1 + 4 + 8 + ..." a partir de una lista de numeros
export const Suma = ({ xs }) =>
  xs.map((x, i) => (
    <mrow key={i}>
      {i > 0 && <mo>+</mo>}
      <mn>{x}</mn>
    </mrow>
  ));
