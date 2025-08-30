import React, { useState } from "react";
import { FiSettings, FiMaximize } from "react-icons/fi";

const Scoreboard = () => {
  const [fullscreen, setFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setFullscreen(false);
      }
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Buttons */}
      <div style={styles.buttons}>
        <button style={styles.iconBtn}>
          <FiSettings size={20} />
        </button>
        <button style={styles.iconBtn} onClick={toggleFullscreen}>
          <FiMaximize size={20} />
        </button>
      </div>

      {/* Example Layout */}
      <div style={styles.teamBox}>Team A</div>
      <div style={styles.timerBox}>⏱ Timer</div>
      <div style={styles.teamBox}>Team B</div>
    </div>
  );
};

// Inline styles (CSS-in-JS)
const styles = {
  wrapper: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 10,
    position: "relative",
    flexWrap: "wrap", // helps stacking in small view
  },
  buttons: {
    position: "absolute",
    top: 10,
    right: 10,
    display: "flex",
    gap: "8px",
  },
  iconBtn: {
    background: "#222",
    border: "none",
    color: "white",
    padding: "8px",
    borderRadius: "50%",
    cursor: "pointer",
    transition: "0.3s",
  },
  teamBox: {
    background: "#f1f1f1",
    padding: "20px",
    margin: "10px",
    borderRadius: "10px",
    minWidth: "120px",
    textAlign: "center",
    flex: "1 1 200px", // responsive flex
  },
  timerBox: {
    background: "#ffcc00",
    padding: "15px",
    margin: "10px",
    borderRadius: "10px",
    textAlign: "center",
    flex: "1 1 150px",
  },
};

export default Scoreboard;
