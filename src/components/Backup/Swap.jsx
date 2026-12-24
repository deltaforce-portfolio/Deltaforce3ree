/** One of several texts. The others keep their place without being seen, so choosing never changes the height. */
export default function Swap({ texts, shown, className = '', ...rest }) {
  return (
    <p className={`backup__swap ${className}`} {...rest}>
      {texts.map((text, i) => (
        <span key={i} data-shown={i === shown || undefined}>
          {text}
        </span>
      ))}
    </p>
  );
}
