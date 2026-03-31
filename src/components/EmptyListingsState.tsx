/** Bo‘limda e’lon yo‘q yoki hali yuklanmagan paytdan keyin bo‘sh ro‘yxat */
export default function EmptyListingsState({
  className = '',
}: {
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-gray-200 bg-[#fafbfc] px-5 py-12 text-center ${className}`}
    >
      <p className="text-[15px] font-semibold text-gray-700">Hozircha ma&apos;lumotlar yo&apos;q</p>
      <p className="mt-1.5 text-[13px] leading-relaxed text-gray-500">
        Bu bo‘limda hozircha e’lonlar mavjud emas yoki ular hali yuklanmagan.
      </p>
    </div>
  )
}
