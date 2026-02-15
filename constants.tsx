
import React from 'react';

export const COLORS = {
  playerRed: '#ef4444',
  playerBlue: '#3b82f6',
  playerGreen: '#22c55e',
  playerYellow: '#eab308',
  ball: '#f97316',
  penBlack: '#000000',
  penWhite: '#ffffff',
  penBlue: '#2563eb',
  penRed: '#dc2626',
};

export const COURT_ASPECT_RATIO = 2 / 1; // 40m x 20m
export const VIEW_BOX_WIDTH = 1000;
export const VIEW_BOX_HEIGHT = 500;

// Handball court dimensions relative to VIEW_BOX
export const COURT_SPECS = {
  width: 1000,
  height: 500,
  goalWidth: 75, // Scaled roughly
  sixMeterRadius: 150,
  nineMeterRadius: 225,
  centerLineX: 500,
  fourMeterLineX: 100, // Distance from goal
  sevenMeterLineX: 175,
};
