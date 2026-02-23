import { useEffect, useMemo, useState } from "react"
import { getDb, isFirebaseEnabled } from "../lib/firebase.js"
import { addLocalReport } from "../lib/localReports.js"
import { addDoc, collection, serverTimestamp } from "firebase/firestore"

const INPUT_CLASS = "w-full border border-slate-600 bg-slate-900/50 px-3 py-2 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-slate-100"

function ReportForm({ open, onClose, onSuccess }) {
  const enabled = isFirebaseEnabled()
  const db = useMemo(() => getDb(), [])
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("other")
  const [severity, setSeverity] = useState(1)
  const [desc, setDesc] = useState("")
  const [lat, setLat] = useState("")
  const [lon, setLon] = useState("")
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open) return
    setTitle(""); setDesc(""); setImage(null); setImagePreview(""); setError("")
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(String(pos.coords.latitude.toFixed(6)))
          setLon(String(pos.coords.longitude.toFixed(6)))
        },
        () => {}
      )
    }
  }, [open])

  const onImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 500 * 1024) {
      setError("Image must be under 500KB")
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(reader.result)
      setImage(reader.result)
      setError("")
    }
    reader.readAsDataURL(file)
  }

  if (!open) return null

  const submit = async () => {
    setError("")
    if (!title || !lat || !lon) {
      setError("Title and location required")
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        title,
        category,
        severity: Number(severity),
        description: desc,
        lat: Number(lat),
        lon: Number(lon),
        image: image || null,
      }
      if (enabled && db) {
        await addDoc(collection(db, "reports"), { ...payload, createdAt: serverTimestamp() })
      } else {
        addLocalReport(payload)
      }
      if (typeof onSuccess === "function") onSuccess()
      onClose()
    } catch {
      setError("Submission failed")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[9998] p-4">
      <div className="bg-slate-800/95 backdrop-blur-xl text-slate-100 rounded-2xl w-full max-w-md p-5 shadow-2xl border border-slate-600/50">
        <h2 className="text-xl font-bold mb-3 bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">Report Disaster</h2>
        {!enabled && <div className="text-sm text-amber-500 mb-2">Saving locally (this device)</div>}
        <div className="space-y-3">
          <input className={INPUT_CLASS} placeholder="Title *" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className={INPUT_CLASS} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="earthquake">Earthquake</option>
            <option value="fire">Fire</option>
            <option value="flood">Flood</option>
            <option value="storm">Storm</option>
            <option value="volcano">Volcano</option>
            <option value="other">Other</option>
          </select>
          <div>
            <label className="text-xs text-slate-400">Severity (1-5)</label>
            <input className={INPUT_CLASS} type="number" min="1" max="5" value={severity} onChange={(e) => setSeverity(e.target.value)} />
          </div>
          <textarea className={INPUT_CLASS} placeholder="Description" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
          <div>
            <label className="text-xs text-slate-400">Image (optional, max 500KB)</label>
            <input type="file" accept="image/*" onChange={onImageChange} className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-cyan-400" />
            {imagePreview && <img src={imagePreview} alt="Preview" className="mt-2 rounded-lg max-h-24 object-cover" />}
          </div>
          <div className="flex gap-2">
            <input className={`${INPUT_CLASS} flex-1`} placeholder="Latitude *" value={lat} onChange={(e) => setLat(e.target.value)} />
            <input className={`${INPUT_CLASS} flex-1`} placeholder="Longitude *" value={lon} onChange={(e) => setLon(e.target.value)} />
          </div>
          {error && <div className="text-sm text-red-400">{error}</div>}
          <div className="flex justify-end gap-2 pt-2">
            <button className="px-4 py-2 rounded-lg border border-slate-600 hover:bg-slate-700 transition" onClick={onClose} disabled={submitting}>Cancel</button>
            <button className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-medium disabled:opacity-50 transition" onClick={submit} disabled={submitting}>Submit</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportForm
