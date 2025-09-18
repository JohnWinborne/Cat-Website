// src/ByeScreen.jsx
export default function ByeScreen() {
  return (
    <div style={styles.container}>
      <div style={styles.box}>You get the shadow realm</div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    backgroundColor: "black",
  },
  box: {
    
    padding: "40px 80px",
    backgroundColor: "black",
    color: "purple",
    fontWeight: "800",
    borderRadius: "12px",
    // responsive font: min 48px, ideal 10vw, max 160px
    fontSize: "clamp(48px, 10vw, 160px)",
  },
};
