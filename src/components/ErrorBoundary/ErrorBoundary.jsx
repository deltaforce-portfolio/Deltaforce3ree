import { Children, Component } from 'react';

class Boundary extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/** If one of its children breaks, only that one disappears. Without it, React takes the whole page away. */
export default function ErrorBoundary({ children }) {
  return Children.map(children, (child) => <Boundary>{child}</Boundary>);
}
