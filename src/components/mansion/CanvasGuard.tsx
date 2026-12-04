"use client";
import { Component, type ReactNode } from "react";

type State = { dead: boolean };

export class CanvasGuard extends Component<{ children: ReactNode; label: string; background?: string }, State> {
  state: State = { dead: false };
  static getDerivedStateFromError() {
    return { dead: true };
  }
  render() {
    if (this.state.dead) {
      const bg = this.props.background;
      return (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: bg
              ? `linear-gradient(180deg, rgba(5,6,10,.35), rgba(5,6,10,.72)), url(${bg}) center / cover no-repeat`
              : "radial-gradient(ellipse 60% 45% at 50% 35%, rgba(74, 10, 20, 0.45), transparent 70%), linear-gradient(180deg, #0b0c14, #05060a 72%)",
          }}
        />
      );
    }
    return this.props.children;
  }
}
