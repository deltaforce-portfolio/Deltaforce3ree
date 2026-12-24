/** The sign for something that is missing, in the lightest shade a text screen has. */
export default function Hole({ wide = 1 }) {
  return <i className="backup__hole">{'░'.repeat(wide)}</i>;
}
