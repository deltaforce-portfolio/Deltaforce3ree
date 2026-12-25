import { Children, Component } from 'react';

class Boundary extends Component {
  state = { broken: false, attempt: this.props.attempt };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  static getDerivedStateFromProps({ attempt }, state) {
    return attempt === state.attempt ? null : { broken: false, attempt };
  }

  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/**
 * If one of its children breaks, only that one disappears. Without it, React takes the whole page away.
 * When `attempt` changes, whatever broke gets another chance.
 */
export default function ErrorBoundary({ attempt, children }) {
  return Children.map(children, (child) => <Boundary attempt={attempt}>{child}</Boundary>);
}
