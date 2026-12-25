import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-20 text-center">
      <h1 className="text-xl font-medium text-gray-700">ไม่พบหน้านี้</h1>
      <Link to="/" className="text-primary-600 hover:underline mt-4 inline-block">← กลับหน้าแรก</Link>
    </div>
  )
}
