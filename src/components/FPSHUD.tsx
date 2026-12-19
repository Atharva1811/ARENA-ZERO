import React, { useState } from 'react';
import { Crosshair, Shield, Clock, Copy, Check, Skull, Zap } from 'lucide-react';
import type { KillFeedItem, WeaponId } from '../../shared/types';
import { WEAPON_CONFIGS } from '../../shared/constants';

interface FPSHUDProps {
  health: number;
  maxHealth: number;
  stamina?: number;
  maxStamina?: number;
  ammo: number;
  maxAmmo: number;
  reserveAmmo?: number;
  fireMode?: 'SINGLE' | 'AUTO';
  onToggleFireMode?: () => void;
  currentWeapon?: WeaponId;
  isScoped?: boolean;
  onSelectWeapon?: (weaponId: WeaponId) => void;
  isReloading: boolean;
  matchTimeSeconds: number;
  roomCode?: string;
  playerCount?: number;
  maxClients?: number;
  killFeed: KillFeedItem[];
  showHitmarker: boolean;
  isHeadshotHit: boolean;
  showDamageVignette: boolean;
  isPointerLocked: boolean;
  onRequestPointerLock: () => void;
}

export const FPSHUD: React.FC<FPSHUDProps> = ({
  health,
  maxHealth,
  stamina = 100,
  maxStamina = 100,
  ammo,
  maxAmmo,
  reserveAmmo = 72,
  fireMode = 'AUTO',
  onToggleFireMode,
  currentWeapon = 'rifle',
  isScoped = false,
  onSelectWeapon,
  isReloading,
  matchTimeSeconds,
  roomCode,
  playerCount = 1,
  maxClients = 8,
  killFeed,
  showHitmarker,
  isHeadshotHit,
  showDamageVignette,
  isPointerLocked,
  onRequestPointerLock,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);

  // Format match timer (mm:ss)
  const minutes = Math.floor(matchTimeSeconds / 60);
  const seconds = matchTimeSeconds % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const handleCopyLink = () => {
    if (!roomCode) return;
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    });
  };

  const healthPct = Math.max(0, Math.min(100, (health / maxHealth) * 100));
  const staminaPct = Math.max(0, Math.min(100, (stamina / maxStamina) * 100));

  const weaponConfig = WEAPON_CONFIGS[currentWeapon] || WEAPON_CONFIGS.rifle;
  const activeWeaponName = weaponConfig.name.toUpperCase();
  const displayCellCount = Math.min(12, Math.max(0, maxAmmo));
  const chargedCellCount = maxAmmo > 0 ? Math.ceil((ammo / maxAmmo) * displayCellCount) : 0;

  const WEAPON_SLOTS: { id: WeaponId; key: string; label: string }[] = [
    { id: 'knife', key: '1', label: 'KNIFE' },
    { id: 'pistol', key: '2', label: 'PISTOL' },
    { id: 'rifle', key: '3', label: 'RIFLE' },
    { id: 'sniper', key: '4', label: 'SNIPER' },
  ];

  return (
    <div className="fps-hud-root">
      {/* 1. Fullscreen Damage Vignette Flash */}
      <div
        className={`hud-damage-vignette ${showDamageVignette ? 'active' : ''}`}
        aria-hidden="true"
      />

      {/* 2. Fullscreen Tactical Sniper Scope Overlay */}
      {isScoped && (
        <div className="sniper-scope-overlay" aria-hidden="true">
          <div className="scope-lens-vignette" />
          <div className="scope-reticle-crosshair">
            <div className="scope-line vertical" />
            <div className="scope-line horizontal" />
            <div className="scope-center-circle" />
            <div className="scope-center-dot" />
            {/* Elevation and range hash marks */}
            <div className="scope-hash top-1" />
            <div className="scope-hash top-2" />
            <div className="scope-hash bottom-1" />
            <div className="scope-hash bottom-2" />
            <div className="scope-hash bottom-3" />
            <div className="scope-hash left-1" />
            <div className="scope-hash left-2" />
            <div className="scope-hash right-1" />
            <div className="scope-hash right-2" />
            <div className="scope-hud-readout readout-left">
              <span className="readout-label">ELEV</span>
              <span className="readout-val">100m</span>
            </div>
            <div className="scope-hud-readout readout-right">
              <span className="readout-label">OPTICS</span>
              <span className="readout-val">8.0X</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Top Header Bar: Room Code & Match Timer */}
      <header className="hud-top-bar">
        {roomCode && (
          <div className="hud-room-badge" onClick={handleCopyLink} title="Click to copy invite link">
            <span className="room-label">ROOM:</span>
            <span className="room-code">{roomCode}</span>
            <button className="btn-copy-code" aria-label="Copy room invite link">
              {copiedCode ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
            </button>
            {copiedCode && <span className="copied-tooltip">Link Copied!</span>}
          </div>
        )}

        {/* Player Count & Matchmaking Status */}
        <div className="hud-players-badge">
          <span className="players-label">COMBATANTS:</span>
          <span className="players-count">{playerCount} / {maxClients}</span>
          {playerCount <= 1 && (
            <span className="waiting-tag">WAITING FOR FOES</span>
          )}
        </div>

        <div className="hud-match-timer">
          <Clock size={16} className="timer-icon" />
          <span className="timer-digits">{formattedTime}</span>
        </div>
      </header>

      {/* 4. Kill Feed (Top Right) */}
      <aside className="hud-killfeed">
        {killFeed.slice(-5).map((item) => (
          <div key={item.id} className="killfeed-item">
            <span className="killer-name">{item.killerName}</span>
            <span className="kill-icon-wrapper">
              <Skull size={14} className={item.headshot ? 'headshot-skull' : 'normal-skull'} />
              {item.headshot && <span className="headshot-tag">CRIT</span>}
            </span>
            <span className="victim-name">{item.victimName}</span>
          </div>
        ))}
      </aside>

      {/* 5. Center Reticle / Crosshair (hidden while scoped in) */}
      {!isScoped && (
        <div className="hud-center-crosshair">
          <div className="crosshair-reticle">
            <div className="reticle-line top" />
            <div className="reticle-line bottom" />
            <div className="reticle-line left" />
            <div className="reticle-line right" />
            <div className="reticle-center-dot" />
          </div>

          {/* Dynamic Hitmarker 'X' Overlay */}
          {showHitmarker && (
            <div className={`hitmarker-flair ${isHeadshotHit ? 'headshot' : 'bodyshot'}`}>
              <div className="hit-slash slash-1" />
              <div className="hit-slash slash-2" />
            </div>
          )}
        </div>
      )}

      {/* Scoped hitmarker flair centered on sniper scope */}
      {isScoped && showHitmarker && (
        <div className="hud-center-crosshair">
          <div className={`hitmarker-flair ${isHeadshotHit ? 'headshot' : 'bodyshot'}`}>
            <div className="hit-slash slash-1" />
            <div className="hit-slash slash-2" />
          </div>
        </div>
      )}

      {/* 6. Pointer Lock Prompt (if cursor unlocked during match) */}
      {!isPointerLocked && (
        <div className="hud-pointerlock-banner" onClick={onRequestPointerLock}>
          <Crosshair size={20} className="pulse-slow" />
          <span>CLICK SCREEN TO ENGAGE TARGETS • PRESS ESC TO UNLOCK CURSOR</span>
        </div>
      )}

      {/* 7. Bottom Combat Dashboard (Health, Stamina, Weapon Hotbar & Ammo) */}
      <footer className="hud-bottom-bar">
        {/* Health Plate & Tactical Stamina (Bottom Left) */}
        <div className="hud-health-card">
          <div className="health-header">
            <div className="health-icon-group">
              <Shield size={16} className="health-icon" />
              <span className="label">ARMOR INTEGRITY</span>
            </div>
            <span className={`health-digits ${health < 30 ? 'critical' : ''}`}>
              {Math.round(health)} <span className="max-hp">/ {maxHealth}</span>
            </span>
          </div>

          <div className="health-track">
            <div
              className={`health-fill ${health < 30 ? 'critical' : health < 60 ? 'warning' : 'healthy'}`}
              style={{ width: `${healthPct}%` }}
            />
          </div>

          {/* Tactical Stamina Track */}
          <div className="stamina-track-group">
            <div className="stamina-header">
              <div className="stamina-icon-group">
                <Zap size={14} className="stamina-icon" />
                <span className="label">TACTICAL STAMINA</span>
              </div>
              <span className={`stamina-digits ${stamina < 20 ? 'critical' : ''}`}>
                {Math.round(stamina)} <span className="max-stamina">/ {maxStamina}</span>
              </span>
            </div>
            <div className="stamina-track">
              <div
                className={`stamina-fill ${stamina < 20 ? 'critical' : stamina < 50 ? 'warning' : 'healthy'}`}
                style={{ width: `${staminaPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Tactical Weapon Inventory Hotbar (Center Bottom) */}
        <div className="hud-weapon-selector">
          {WEAPON_SLOTS.map((slot) => {
            const isActive = currentWeapon === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                className={`weapon-slot-pill ${isActive ? 'active' : ''}`}
                onClick={() => onSelectWeapon?.(slot.id)}
                title={`Press [${slot.key}] to equip ${slot.label}`}
              >
                <span className="slot-key">[{slot.key}]</span>
                <span className="slot-name">{slot.label}</span>
              </button>
            );
          })}
        </div>

        {/* Ammunition Counter (Bottom Right) */}
        <div className="hud-ammo-card">
          <div className="ammo-header">
            <span className="ammo-weapon-name">{activeWeaponName}</span>
            <div className="ammo-header-right">
              {currentWeapon === 'rifle' && onToggleFireMode ? (
                <button
                  type="button"
                  className={`fire-mode-badge ${fireMode.toLowerCase()}`}
                  onClick={onToggleFireMode}
                  title="Press [B] or click to switch firing mode"
                >
                  <span className="fire-mode-text">MODE: {fireMode}</span>
                  <span className="fire-mode-key">[B]</span>
                </button>
              ) : (
                <span className="fire-mode-badge-static">
                  {currentWeapon === 'knife' ? 'MELEE' : currentWeapon === 'pistol' ? 'SEMI-AUTO' : 'BOLT-ACTION'}
                </span>
              )}
              <span className="ammo-status-tag">
                {currentWeapon === 'knife' ? 'READY' : isReloading ? 'RELOADING...' : 'CHARGED'}
              </span>
            </div>
          </div>

          <div className="ammo-display">
            {currentWeapon === 'knife' ? (
              <div className="ammo-count">
                <span className="current-rounds melee-infinity">∞</span>
                <span className="capacity"> MELEE</span>
              </div>
            ) : (
              <>
                <div className="ammo-count">
                  <span className={`current-rounds ${ammo <= Math.ceil(maxAmmo * 0.25) ? 'ammo-low' : ''}`}>{ammo}</span>
                  <span className="capacity"> / {maxAmmo}</span>
                  <span className="reserve-ammo-count"> [{reserveAmmo}]</span>
                </div>

                {/* Visual bullet cell indicators */}
                <div className="ammo-cartridge-cells">
                  {Array.from({ length: displayCellCount }).map((_, i) => (
                    <span
                      key={i}
                      className={`ammo-cell ${i < chargedCellCount ? 'charged' : 'depleted'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {currentWeapon !== 'knife' && ammo === 0 && !isReloading && reserveAmmo > 0 && (
            <div className="reload-prompt-chip">RELOADING...</div>
          )}
          {currentWeapon !== 'knife' && ammo === 0 && !isReloading && reserveAmmo === 0 && (
            <div className="reload-prompt-chip ammo-empty">OUT OF AMMO</div>
          )}
        </div>
      </footer>
    </div>
  );
};
