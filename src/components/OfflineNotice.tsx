/** Shown when the API does not answer, so that it does not look like "nothing found" */
export default function OfflineNotice() {
  return (
    <div role="alert" className="max-w-2xl mx-auto bg-amber-50 border border-amber-300 rounded-xl px-5 py-4 text-center">
      <h3 className="font-semibold text-amber-800 mb-1">ระบบค้นหายังไม่เปิดให้บริการ</h3>
      <p className="text-sm text-amber-700">
        ติดต่อฐานข้อมูลร้านค้าไม่ได้ในขณะนี้ เว็บนี้เป็นต้นแบบ ยังไม่ใช่บริการจริง
      </p>
    </div>
  )
}
