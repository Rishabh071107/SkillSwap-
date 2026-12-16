import { Component } from 'react';
import { Button } from './Button.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="sb-main">
          <div className="sb-card sb-card__body" style={{ maxWidth: 520, margin: '48px auto' }}>
            <h2 className="sb-card__title">Something went wrong</h2>
            <p style={{ color: 'var(--color-text-secondary)', margin: '8px 0 16px' }}>
              {this.state.error?.message || 'An unexpected UI error occurred.'}
            </p>
            <Button onClick={() => window.location.reload()}>Reload page</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
