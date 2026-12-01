import { Component } from 'react';
import { reportError } from '../lib/sentry';

// Si un écran plante : on affiche un message au lieu d'une page blanche, et on envoie l'erreur à Sentry
export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    reportError(error, { componentStack: info.componentStack });
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ color: '#FAFAF8', padding: 24, fontFamily: 'system-ui' }}>
          <p style={{ fontWeight: 600 }}>Oups, FONTE a planté.</p>
          <p style={{ opacity: 0.7 }}>Recharge la page. Tes données sont en sécurité.</p>
          <button
            onClick={() => location.reload()}
            style={{
              marginTop: 16,
              padding: '10px 18px',
              borderRadius: 999,
              background: '#FF4F33',
              color: '#fff',
              border: 0,
            }}
          >
            Recharger
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
