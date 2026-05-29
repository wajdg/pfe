import React, { useEffect, useRef, useState } from 'react'

export default function GaussianSplatViewer({ url }){
  const containerRef = useRef(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    let cleanup = null
    if(!url){ setLoading(false); setError('No splat file provided'); return }

    // dynamic import so app still runs if package is missing
    import('@mkkellogg/gaussian-splats-3d').then(mod=>{
      try{
        const viewer = new mod.GaussianSplatViewer({ container: containerRef.current })
        viewer.load(url).then(()=>{
          setLoading(false)
        }).catch(e=>{
          setError(String(e)); setLoading(false)
        })
        cleanup = ()=>{ try{ viewer.dispose() }catch(_){} }
      }catch(e){ setError(String(e)); setLoading(false) }
    }).catch(e=>{
      setError('Missing package @mkkellogg/gaussian-splats-3d'); setLoading(false)
    })

    return ()=>{ if(cleanup) cleanup() }
  },[url])

  return (
    <div className="w-full h-96 bg-black rounded overflow-hidden relative">
      {loading && <div className="absolute inset-0 flex items-center justify-center text-white">Loading splat...</div>}
      {error && <div className="absolute inset-0 flex items-center justify-center text-red-400">{error}</div>}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
