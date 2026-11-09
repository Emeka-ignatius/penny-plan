"use client";

import { Component, type ReactNode } from "react";

/**
 * Keeps one broken card from taking the whole Home screen down. A card that throws shows nothing, and the reason goes to the
 * console (with the card's name) so it can be found. The rest of Home keeps working.
 */
export class CardGuard extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[home] the "${this.props.name}" card failed to show`, error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
