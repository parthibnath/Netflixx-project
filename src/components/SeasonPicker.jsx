import React, { useState, useEffect } from 'react'
import { api, posterUrl } from '../lib/api.js'
import styles from './SeasonPicker.module.css'

export default function SeasonPicker({ show, onPlay }) {
  const [seasons, setSeasons] = useState([])
  const [activeSeason, setActiveSeason] = useState(1)
  const [episodes, setEpisodes] = useState([])
  const [epLoading, setEpLoading] = useState(false)

  useEffect(() => {
    if (!show) return
    api.tvDetails(show.id).then(details => {
      const s = (details.seasons || []).filter(s => s.season_number > 0)
      if (s.length === 0 && details.number_of_seasons) {
        const arr = []
        for (let i = 1; i <= details.number_of_seasons; i++) arr.push({ season_number: i, name: `Season ${i}`, episode_count: null })
        setSeasons(arr)
      } else {
        setSeasons(s)
      }
      setActiveSeason(s[0]?.season_number || 1)
    }).catch(() => {
      const n = show.number_of_seasons || 1
      const arr = []
      for (let i = 1; i <= n; i++) arr.push({ season_number: i, name: `Season ${i}`, episode_count: null })
      setSeasons(arr)
      setActiveSeason(1)
    })
  }, [show.id])

  useEffect(() => {
    if (!activeSeason) return
    setEpLoading(true)
    setEpisodes([])
    api.seasonDetails(show.id, activeSeason).then(data => {
      setEpisodes(data.episodes || [])
    }).catch(() => setEpisodes([])).finally(() => setEpLoading(false))
  }, [show.id, activeSeason])

  if (!show) return null
  const poster = posterUrl(show.poster_path)

  return (
    <div className={styles.wrap}>
      <div className={styles.showHeader}>
        {poster && <img src={poster} alt={show.name} className={styles.showPoster} />}
        <div className={styles.showMeta}>
          <h3 className={styles.showName}>{show.name}</h3>
          {show.first_air_date && <span className={styles.showYear}>{show.first_air_date.slice(0, 4)}</span>}
          {show.vote_average > 0 && <span className={styles.showRating}>★ {parseFloat(show.vote_average).toFixed(1)}</span>}
        </div>
      </div>

      <div className={styles.seasonTabs}>
        {seasons.map(s => (
          <button
            key={s.season_number}
            className={`${styles.seasonBtn} ${activeSeason === s.season_number ? styles.active : ''}`}
            onClick={() => setActiveSeason(s.season_number)}
          >
            S{s.season_number}
          </button>
        ))}
      </div>

      {epLoading ? (
        <p className={styles.epLoading}>Loading episodes…</p>
      ) : episodes.length > 0 ? (
        <div className={styles.epGrid}>
          {episodes.map(ep => (
            <button
              key={ep.episode_number}
              className={styles.epBtn}
              onClick={() => onPlay(activeSeason, ep.episode_number)}
              title={ep.name}
            >
              <span className={styles.epNum}>E{ep.episode_number}</span>
              <span className={styles.epLabel}>Play</span>
            </button>
          ))}
        </div>
      ) : (
        <p className={styles.epLoading}>No episode data available.</p>
      )}
    </div>
  )
}
