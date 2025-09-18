import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(p){ super(p); this.state = { hasError:false, err:null }; }
  static getDerivedStateFromError(err){ return { hasError:true, err }; }
  componentDidCatch(err, info){ console.error("App crashed:", err, info); }
  render(){
    if (this.state.hasError) {
      return (
        <div style={{ padding:24, fontFamily:"monospace", color:"#111", background:"#ffeaea" }}>
          <h2>Something went wrong 😿</h2>
          <pre style={{ whiteSpace:"pre-wrap" }}>{String(this.state.err)}</pre>
          <p>Check DevTools → Console for the exact file/line.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
