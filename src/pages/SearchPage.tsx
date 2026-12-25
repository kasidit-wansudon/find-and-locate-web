import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import OfflineNotice from '../components/OfflineNotice'
import SearchBar from '../components/SearchBar'
import ProductCard from '../components/ProductCard'
import { searchProducts, type SearchResult } from '../lib/api'
import { useGeolocation } from '../hooks/useGeolocation'

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const category = searchParams.get('category') || ''

  const [results, setResults] = useState<SearchResult[]>([])
  const [total, setTotal] = useState(0)
  const [searching, setSearching] = useState(false)
  const [offline, setOffline] = useState(false)
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<string>('distance')
  const geo = useGeolocation()
  const asked = !!(query || category)
  const loading = asked && !geo.denied && (geo.loading || (searching && page === 1))

  useEffect(() => { setPage(1) }, [query, category, sort])

  useEffect(() => {
    if (!query && !category) return
    // Don't search if location is not available
    if (geo.denied || geo.loading) return

    let current = true // an older answer must not replace a newer one
    setSearching(true)
    setOffline(false)

    searchProducts(query, {
      lat: geo.lat ?? undefined,
      lng: geo.lng ?? undefined,
      category: category || undefined,
      sort,
      page,
    })
      .then(res => {
        if (!current) return
        setResults(shown => page === 1 ? res.data || [] : [...shown, ...(res.data || [])])
        setTotal(res.meta?.total || 0)
      })
      .catch(() => {
        if (!current) return
        setResults([])
        setTotal(0)
        setOffline(true)
      })
      .finally(() => { if (current) setSearching(false) })
    return () => { current = false }
  }, [query, category, sort, page, geo.lat, geo.lng, geo.denied, geo.loading])

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Search bar */}
      <div className="mb-6">
        <SearchBar key={query} initialQuery={query} />
      </div>

      {/* Location denied alert */}
      {asked && geo.denied && (
        <div className="mb-6 bg-amber-50 border border-amber-300 rounded-xl px-5 py-4 flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">📍</span>
          <div>
            <h3 className="font-semibold text-amber-800 mb-1">ไม่สามารถระบุตำแหน่งได้</h3>
            <p className="text-sm text-amber-700">
              {geo.error || 'กรุณาอนุญาตการเข้าถึงตำแหน่งเพื่อค้นหาร้านค้าใกล้คุณ'}
            </p>
            <p className="text-xs text-amber-600 mt-2">
              ไปที่ตั้งค่าเบราว์เซอร์ → อนุญาตตำแหน่ง → รีเฟรชหน้านี้
            </p>
          </div>
        </div>
      )}

      {/* Filters & sort */}
      {asked && !geo.denied && !offline && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="text-sm text-gray-500">
            {loading ? (
              geo.loading ? 'กำลังรอตำแหน่ง...' : 'กำลังค้นหา...'
            ) : (
              <>พบ <span className="font-semibold text-gray-800">{total}</span> รายการ {category && <>ในหมวด <span className="text-primary-600">{category}</span></>} {query && <>สำหรับ "<span className="text-primary-600">{query}</span>"</>}</>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">เรียงตาม:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-primary-200"
            >
              <option value="distance">ระยะทาง</option>
              <option value="price">ราคา</option>
              <option value="rating">คะแนน</option>
            </select>
          </div>
        </div>
      )}

      {/* Results */}
      {geo.denied && asked ? null : offline ? (
        <OfflineNotice />
      ) : loading ? (
        <div className="flex flex-col items-center py-20">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4" />
          {geo.loading ? (
            // Lasts until the visitor answers the browser, which may be never
            <div className="text-center">
              <p className="text-gray-600 mb-1">กำลังรอตำแหน่งของคุณ...</p>
              <p className="text-sm text-gray-500">ถ้าเบราว์เซอร์ถาม กรุณาอนุญาตตำแหน่งเพื่อค้นหาร้านค้าใกล้คุณ</p>
              <p className="text-sm text-gray-500">ถ้าไม่เห็นคำถาม ให้รีเฟรชหน้านี้</p>
            </div>
          ) : (
            <p className="text-gray-400">กำลังค้นหาร้านค้า...</p>
          )}
        </div>
      ) : results.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {results.map((r, i) => (
            <ProductCard key={`${r.shop.id}-${r.product.id}-${i}`} result={r} />
          ))}
          {results.length < total && (
            <button onClick={() => setPage(p => p + 1)} disabled={searching} className="btn-secondary sm:col-span-2">
              {searching ? 'กำลังโหลด...' : 'ดูเพิ่ม'}
            </button>
          )}
        </div>
      ) : query || category ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">ไม่พบผลลัพธ์</h3>
          <p className="text-gray-400">ลองเปลี่ยนคำค้นหาหรือหมวดหมู่</p>
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📍</div>
          <h3 className="text-lg font-medium text-gray-700 mb-2">ค้นหาสินค้าที่ต้องการ</h3>
          <p className="text-gray-400">พิมพ์ชื่อสินค้าด้านบนเพื่อเริ่มค้นหา</p>
        </div>
      )}
    </div>
  )
}
