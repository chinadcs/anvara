'use client'

import { motion } from "framer-motion";

function MarketplaceIllustration() {
  const floatTransition = {
    repeat: Infinity,
    repeatType: "reverse" as const,
    duration: 3,
    ease: "easeInOut" as const,
  };

  const dashTransition = {
    duration: 8,
    repeat: Infinity,
    ease: "linear" as const,
  };

  const pulseTransition = {
    duration: 2.5,
    repeat: Infinity,
    ease: "easeInOut" as const,
  };

  return (
    <svg
      width="380"
      height="340"
      viewBox="0 0 380 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      role="img"
    >
      {/* Outer rotating dashed circle */}
      <motion.circle
        cx="190"
        cy="170"
        r="130"
        stroke="rgba(255,255,255,0.04)"
        strokeWidth="1"
        strokeDasharray="8 8"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: "190px 170px" }}
      />

      {/* Middle dashed circle – stationary */}
      <circle
        cx="190"
        cy="170"
        r="88"
        stroke="rgba(241,90,36,0.1)"
        strokeWidth="1"
        strokeDasharray="5 5"
      />

      {/* Animated groups: PUB circles + text */}
      <motion.g
        animate={{ y: [0, -10, 0], x: [0, 2, 0] }}
        transition={floatTransition}
      >
        <circle
          cx="52"
          cy="90"
          r="30"
          fill="rgba(34,197,94,0.08)"
          stroke="rgba(34,197,94,0.35)"
          strokeWidth="1.5"
        />
        <text
          x="52"
          y="94"
          textAnchor="middle"
          fontSize="8.5"
          fill="rgba(34,197,94,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          PUB
        </text>
      </motion.g>

      <motion.g
        animate={{ y: [0, -8, 0], x: [0, -1, 0] }}
        transition={{ ...floatTransition, delay: 0.2 }}
      >
        <circle
          cx="44"
          cy="210"
          r="24"
          fill="rgba(34,197,94,0.08)"
          stroke="rgba(34,197,94,0.3)"
          strokeWidth="1.5"
        />
        <text
          x="44"
          y="214"
          textAnchor="middle"
          fontSize="8"
          fill="rgba(34,197,94,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          PUB
        </text>
      </motion.g>

      <motion.g
        animate={{ y: [0, -6, 0], x: [0, 1, 0] }}
        transition={{ ...floatTransition, delay: 0.4 }}
      >
        <circle
          cx="96"
          cy="165"
          r="20"
          fill="rgba(34,197,94,0.08)"
          stroke="rgba(34,197,94,0.28)"
          strokeWidth="1.5"
        />
        <text
          x="96"
          y="169"
          textAnchor="middle"
          fontSize="7"
          fill="rgba(34,197,94,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          PUB
        </text>
      </motion.g>

      {/* SPO groups */}
      <motion.g
        animate={{ y: [0, -10, 0], x: [0, -2, 0] }}
        transition={floatTransition}
      >
        <circle
          cx="328"
          cy="90"
          r="26"
          fill="rgba(241,90,36,0.08)"
          stroke="rgba(241,90,36,0.35)"
          strokeWidth="1.5"
        />
        <text
          x="328"
          y="94"
          textAnchor="middle"
          fontSize="8.5"
          fill="rgba(241,90,36,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          SPO
        </text>
      </motion.g>

      <motion.g
        animate={{ y: [0, -8, 0], x: [0, 1, 0] }}
        transition={{ ...floatTransition, delay: 0.2 }}
      >
        <circle
          cx="336"
          cy="210"
          r="22"
          fill="rgba(241,90,36,0.08)"
          stroke="rgba(241,90,36,0.3)"
          strokeWidth="1.5"
        />
        <text
          x="336"
          y="214"
          textAnchor="middle"
          fontSize="8"
          fill="rgba(241,90,36,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          SPO
        </text>
      </motion.g>

      <motion.g
        animate={{ y: [0, -6, 0], x: [0, -1, 0] }}
        transition={{ ...floatTransition, delay: 0.4 }}
      >
        <circle
          cx="286"
          cy="165"
          r="18"
          fill="rgba(241,90,36,0.08)"
          stroke="rgba(241,90,36,0.28)"
          strokeWidth="1.5"
        />
        <text
          x="286"
          y="169"
          textAnchor="middle"
          fontSize="7"
          fill="rgba(241,90,36,0.85)"
          fontFamily="system-ui, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          SPO
        </text>
      </motion.g>

      {/* Dashed lines remain unchanged */}
      <motion.line
        x1="80"
        y1="106"
        x2="158"
        y2="152"
        stroke="rgba(34,197,94,0.28)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={dashTransition}
      />
      <motion.line
        x1="66"
        y1="196"
        x2="158"
        y2="178"
        stroke="rgba(34,197,94,0.22)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={{ ...dashTransition, delay: 0.5 }}
      />
      <motion.line
        x1="116"
        y1="165"
        x2="158"
        y2="165"
        stroke="rgba(34,197,94,0.22)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={{ ...dashTransition, delay: 1 }}
      />

      <motion.line
        x1="222"
        y1="152"
        x2="304"
        y2="106"
        stroke="rgba(241,90,36,0.28)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={dashTransition}
      />
      <motion.line
        x1="222"
        y1="178"
        x2="316"
        y2="200"
        stroke="rgba(241,90,36,0.22)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={{ ...dashTransition, delay: 0.5 }}
      />
      <motion.line
        x1="222"
        y1="165"
        x2="268"
        y2="165"
        stroke="rgba(241,90,36,0.22)"
        strokeWidth="1"
        strokeDasharray="5 4"
        animate={{ strokeDashoffset: [0, 20] }}
        transition={{ ...dashTransition, delay: 1 }}
      />

      {/* Central pulsing circles + text */}
      <motion.circle
        cx="190"
        cy="170"
        r="48"
        fill="rgba(241,90,36,0.12)"
        stroke="rgba(241,90,36,0.45)"
        strokeWidth="1.5"
        animate={{ scale: [1, 1.03, 1], opacity: [0.7, 1, 0.7] }}
        transition={pulseTransition}
      />
      <motion.circle
        cx="190"
        cy="170"
        r="30"
        fill="rgba(241,90,36,0.2)"
        stroke="rgba(241,90,36,0.65)"
        strokeWidth="1.5"
        animate={{ scale: [1, 1.06, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ ...pulseTransition, delay: 0.1 }}
      />
      <motion.text
        x="190"
        y="175"
        textAnchor="middle"
        fontSize="18"
        fontWeight="800"
        fill="#f15a24"
        fontFamily="Georgia, serif"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ ...pulseTransition, delay: 0.2 }}
      >
        A
      </motion.text>

      {/* Bottom text blocks with fade-in */}
      <motion.rect
        x="132"
        y="44"
        width="116"
        height="26"
        rx="7"
        fill="rgba(241,90,36,0.12)"
        stroke="rgba(241,90,36,0.3)"
        strokeWidth="1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      />
      <motion.text
        x="190"
        y="61"
        textAnchor="middle"
        fontSize="9"
        fill="rgba(241,90,36,0.9)"
        fontFamily="system-ui, sans-serif"
        fontWeight="600"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        $2.4K avg. placement
      </motion.text>

      <motion.rect
        x="122"
        y="260"
        width="136"
        height="26"
        rx="7"
        fill="rgba(34,197,94,0.08)"
        stroke="rgba(34,197,94,0.28)"
        strokeWidth="1"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      />
      <motion.text
        x="190"
        y="277"
        textAnchor="middle"
        fontSize="9"
        fill="rgba(34,197,94,0.85)"
        fontFamily="system-ui, sans-serif"
        fontWeight="600"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        98% satisfaction rate
      </motion.text>

      {/* Decorative dots */}
      <circle cx="120" cy="126" r="3" fill="rgba(34,197,94,0.6)" />
      <circle cx="164" cy="112" r="2" fill="rgba(34,197,94,0.4)" />
      <circle cx="258" cy="124" r="3" fill="rgba(241,90,36,0.55)" />
      <circle cx="218" cy="112" r="2" fill="rgba(241,90,36,0.4)" />
    </svg>
  );
}

export default MarketplaceIllustration;