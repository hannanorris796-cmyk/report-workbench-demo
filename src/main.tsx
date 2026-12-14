import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import RevisionMaterials from './revisionMaterials/RevisionMaterials.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
  {window.location.pathname.replace(/\/$/, '').endsWith('/revision-materials') || new URLSearchParams(window.location.search).get('view') === 'revision-materials' ? <RevisionMaterials /> : <App />}
  </StrictMode>,
)
