import { useMemo, useState } from 'react'
import { ArrowLeft, Check, Copy, CreditCard } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { createListingSubmission } from '../api/listingsApi'
import { getAuthToken } from '../lib/authToken'

const CARD_NUMBER = '8600123456789012'

export default function CreateListingPage() {
  const navigate = useNavigate()
  const [tariff, setTariff] = useState<'simple' | 'vip'>('simple')
  const [title, setTitle] = useState('')
  const [typeLabel, setTypeLabel] = useState('')
  const [categoryId, setCategoryId] = useState('ijara')
  const [audience, setAudience] = useState('hamma-uchun')
  const [district, setDistrict] = useState('')
  const [region, setRegion] = useState('Toshkent shahri')
  const [address, setAddress] = useState('')
  const [price, setPrice] = useState('')
  const [priceLabel, setPriceLabel] = useState('/ oyiga')
  const [beds, setBeds] = useState<number | null>(null)
  const [baths, setBaths] = useState<number | null>(null)
  const [areaM2, setAreaM2] = useState<number | null>(null)
  const [buildingFloors, setBuildingFloors] = useState<number | null>(null)
  const [floorNumber, setFloorNumber] = useState<number | null>(null)
  const [propertyCondition, setPropertyCondition] = useState('')
  const [landAreaSotix, setLandAreaSotix] = useState('')
  const [heatingSystem, setHeatingSystem] = useState('')
  const [mortgage, setMortgage] = useState<'ha' | 'yoq'>('yoq')
  const [mortgageTerms, setMortgageTerms] = useState('')
  const [prepayment, setPrepayment] = useState<'ha' | 'yoq'>('yoq')
  const [rentalPeriod, setRentalPeriod] = useState<'qisqa' | 'uzoq'>('uzoq')
  const [paymentType, setPaymentType] = useState<'naqd' | 'kredit' | 'subsidiya'>('naqd')
  const [docsInfo, setDocsInfo] = useState('')
  const [bathroom, setBathroom] = useState<'bor' | 'yoq'>('bor')
  const [toilet, setToilet] = useState<'bor' | 'yoq'>('bor')
  const [gas, setGas] = useState<'bor' | 'yoq'>('bor')
  const [electricity, setElectricity] = useState<'bor' | 'yoq'>('bor')
  const [water, setWater] = useState<'bor' | 'yoq'>('bor')
  const [sewer, setSewer] = useState<'bor' | 'yoq'>('bor')
  const [lift, setLift] = useState<'bor' | 'yoq'>('yoq')
  const [amenities, setAmenities] = useState('')
  const [extraInfo, setExtraInfo] = useState('')
  const [description, setDescription] = useState('')
  const [phone1, setPhone1] = useState('')
  const [phone2, setPhone2] = useState('')
  const [phone3, setPhone3] = useState('')
  const [images, setImages] = useState<File[]>([])
  const [proof, setProof] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const needsAudience = useMemo(() => categoryId === 'ijara' || categoryId === 'kvartira', [categoryId])
  const isKvartira = categoryId === 'kvartira'
  const isIjara = categoryId === 'ijara'
  const isHovli = categoryId === 'hovli'

  const yn = (v: 'bor' | 'yoq' | 'ha') => (v === 'yoq' ? "Yo'q" : 'Bor')

  const onCopyCard = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CARD_NUMBER)
        setMsg('Karta raqami nusxalandi.')
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
        return
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea')
      ta.value = CARD_NUMBER
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.focus()
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      if (ok) {
        setMsg('Karta raqami nusxalandi.')
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2000)
      } else {
        setErr("Copy ishlamadi. Raqamni qo'lda nusxalang.")
      }
    } catch {
      setErr("Copy ishlamadi. Raqamni qo'lda nusxalang.")
    }
  }

  const onSubmit = async () => {
    if (!getAuthToken()) {
      navigate('/kirish')
      return
    }
    if (!proof) {
      setErr('Chek faylini yuklang.')
      return
    }
    if (images.length === 0) {
      setErr("Kamida 1 ta e'lon rasmi yuklang.")
      return
    }
    if (!phone1.trim()) {
      setErr("Kamida 1 ta telefon raqam kiriting.")
      return
    }
    setErr(null)
    setMsg(null)
    setLoading(true)
    try {
      const infoLines: string[] = []
      if (isHovli) {
        infoLines.push('Hovli uy haqida ma\'lumot:')
        infoLines.push(`Yer maydoni (sotix): ${landAreaSotix || '-'}`)
        infoLines.push(`Xonalar soni: ${beds ?? '-'}`)
        infoLines.push(`Hammom: ${yn(bathroom)}`)
        infoLines.push(`Hojatxona: ${yn(toilet)}`)
        infoLines.push(`Gaz: ${yn(gas)}`)
        infoLines.push(`Elektr: ${yn(electricity)}`)
        infoLines.push(`Suv: ${yn(water)}`)
        infoLines.push(`Kanalizatsiya: ${yn(sewer)}`)
        infoLines.push(`Isitish tizimi: ${heatingSystem || '-'}`)
        infoLines.push(`Ta'mir holati: ${propertyCondition || '-'}`)
        infoLines.push(`Ipoteka: ${mortgage === 'ha' ? 'Bor' : "Yo'q"}`)
        if (mortgage === 'ha') infoLines.push(`Ipoteka shartlari: ${mortgageTerms || '-'}`)
        infoLines.push(`To'lov turi: ${paymentType}`)
      }
      if (isKvartira || isIjara) {
        infoLines.push('Kvartira haqida ma\'lumot:')
        infoLines.push(`Qavat / Bino: ${floorNumber ?? '-'} / ${buildingFloors ?? '-'}`)
        infoLines.push(`Maydon: ${areaM2 ?? '-'} m2`)
        infoLines.push(`Xonalar soni: ${beds ?? '-'}`)
        infoLines.push(`Hammom: ${yn(bathroom)}`)
        infoLines.push(`Hojatxona: ${yn(toilet)}`)
        infoLines.push(`Gaz: ${yn(gas)}`)
        infoLines.push(`Elektr: ${yn(electricity)}`)
        infoLines.push(`Suv: ${yn(water)}`)
        infoLines.push(`Kanalizatsiya: ${yn(sewer)}`)
        infoLines.push(`Lift: ${yn(lift)}`)
        infoLines.push(`Isitish tizimi: ${heatingSystem || '-'}`)
        infoLines.push(`Ta'mir holati: ${propertyCondition || '-'}`)
        infoLines.push(`Hujjatlar: ${docsInfo || '-'}`)
        if (isIjara) {
          infoLines.push(`Oldindan to'lov: ${prepayment === 'ha' ? 'Bor' : "Yo'q"}`)
          infoLines.push(`Ijara muddati: ${rentalPeriod === 'qisqa' ? 'Qisqa muddat' : 'Uzoq muddat'}`)
        } else {
          infoLines.push(`To'lov turi: ${paymentType}`)
        }
      }
      const finalDescription = [description, infoLines.join('\n')].filter(Boolean).join('\n\n')

      await createListingSubmission({
        tariff,
        title,
        type_label: typeLabel || categoryId,
        category_id: categoryId,
        audience: needsAudience ? audience : '',
        district,
        region,
        address_line: address,
        price,
        price_label: priceLabel,
        beds: beds ?? 0,
        baths: baths ?? 0,
        area_m2: areaM2 ?? 0,
        building_floors: isKvartira ? buildingFloors : null,
        floor_number: isKvartira || isIjara ? floorNumber : null,
        property_condition: isKvartira || isIjara || isHovli ? propertyCondition : '',
        amenities,
        extra_info: extraInfo,
        description: finalDescription,
        phone1: phone1.trim(),
        phone2: phone2.trim(),
        phone3: phone3.trim(),
        payment_proof: proof,
        images,
      })
      setMsg("Ariza yuborildi. Admin chekni tekshirib 24 soat ichida e'lonni joylaydi.")
      setTitle('')
      setDescription('')
      setImages([])
      setProof(null)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Yuborishda xatolik')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh bg-[#f6f8fc] pb-28 lg:pb-10">
      <div className="mx-auto max-w-3xl px-4 pt-4">
        <div className="mb-4 flex items-center gap-3">
          <Link to="/" className="rounded-full bg-white p-2.5 shadow-sm">
            <ArrowLeft className="size-5 text-gray-700" />
          </Link>
          <h1 className="text-xl font-extrabold text-gray-900">E&apos;lon berish</h1>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-[13px] font-semibold text-gray-500">Tariflar</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setTariff('simple')}
              className={`rounded-xl border px-3 py-2 text-left ${tariff === 'simple' ? 'border-[#1a73e8] bg-[#e8f1fe]' : 'border-gray-200'}`}
            >
              <p className="font-bold text-gray-900">Oddiy e&apos;lon</p>
              <p className="text-[13px] text-gray-600">50 000 so&apos;m</p>
            </button>
            <button
              type="button"
              onClick={() => setTariff('vip')}
              className={`rounded-xl border px-3 py-2 text-left ${tariff === 'vip' ? 'border-[#1a73e8] bg-[#e8f1fe]' : 'border-gray-200'}`}
            >
              <p className="font-bold text-gray-900">VIP e&apos;lon</p>
              <p className="text-[13px] text-gray-600">250 000 so&apos;m (Telegram/Instagram/WebApp)</p>
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#f5f6fa] px-3 py-2">
            <div className="min-w-0">
              <p className="text-[12px] text-gray-500">To&apos;lov kartasi</p>
              <p className="font-bold tracking-wide text-gray-900">{CARD_NUMBER}</p>
            </div>
            <button
              onClick={onCopyCard}
              type="button"
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold transition ${
                copied ? 'bg-emerald-50 text-emerald-700' : 'text-[#1a73e8] hover:bg-[#e8f1fe]'
              }`}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="mb-3 text-[13px] font-semibold text-gray-500">E&apos;lon turi</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Sarlavha" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input value={typeLabel} onChange={(e) => setTypeLabel(e.target.value)} placeholder="Mulk turi (masalan: 2 xonali kvartira)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5">
              <option value="ijara">Ijara</option>
              <option value="kvartira">Kvartira</option>
              <option value="hovli">Hovli</option>
              <option value="dacha">Dacha</option>
              <option value="mehmonxona">Mehmonxona</option>
              <option value="quruq-yer">Quruq yer</option>
              <option value="uylar">Uylar</option>
            </select>
            {needsAudience ? (
              <select value={audience} onChange={(e) => setAudience(e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="">Kimlar uchun</option>
                <option value="hamma-uchun">Hamma uchun</option>
                <option value="oilaga">Oilaga</option>
                <option value="qizlarga">Qizlarga</option>
                <option value="chet-elliklarga">Chet elliklarga</option>
                <option value="bollarga">Bollarga</option>
                <option value="quruvchilar-uchun">Quruvchilar uchun</option>
              </select>
            ) : (
              <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Tuman" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            )}
            {isKvartira ? (
              <input
                type="number"
                value={buildingFloors ?? ''}
                onChange={(e) => setBuildingFloors(e.target.value ? Number(e.target.value) : null)}
                placeholder="Bino necha qavatli"
                className="rounded-xl border border-gray-200 px-3 py-2.5"
              />
            ) : isIjara ? (
              <input
                type="number"
                value={buildingFloors ?? ''}
                onChange={(e) => setBuildingFloors(e.target.value ? Number(e.target.value) : null)}
                placeholder="Bino necha qavatli"
                className="rounded-xl border border-gray-200 px-3 py-2.5"
              />
            ) : needsAudience ? (
              <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="Tuman" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            ) : (
              <div />
            )}
            <input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="Viloyat/Shahar" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="To'liq manzil" className="rounded-xl border border-gray-200 px-3 py-2.5 sm:col-span-2" />
            <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Narx (masalan: $950)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input value={priceLabel} onChange={(e) => setPriceLabel(e.target.value)} placeholder="Narx izohi (/ oyiga, / sotuv)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input
              type="number"
              value={beds ?? ''}
              onChange={(e) => setBeds(e.target.value ? Number(e.target.value) : null)}
              placeholder="Xonalar soni (masalan: 3)"
              className="rounded-xl border border-gray-200 px-3 py-2.5"
            />
            <input
              type="number"
              value={baths ?? ''}
              onChange={(e) => setBaths(e.target.value ? Number(e.target.value) : null)}
              placeholder="Sanuzel soni (masalan: 1)"
              className="rounded-xl border border-gray-200 px-3 py-2.5"
            />
            <input
              type="number"
              value={areaM2 ?? ''}
              onChange={(e) => setAreaM2(e.target.value ? Number(e.target.value) : null)}
              placeholder="Maydoni m2 (masalan: 72)"
              className="rounded-xl border border-gray-200 px-3 py-2.5"
            />
            {isKvartira || isIjara ? (
              <>
                <input
                  type="number"
                  value={floorNumber ?? ''}
                  onChange={(e) => setFloorNumber(e.target.value ? Number(e.target.value) : null)}
                  placeholder="Nechanchi qavatda"
                  className="rounded-xl border border-gray-200 px-3 py-2.5"
                />
                <input
                  value={propertyCondition}
                  onChange={(e) => setPropertyCondition(e.target.value)}
                  placeholder="Uy holati (masalan: yevro remont)"
                  className="rounded-xl border border-gray-200 px-3 py-2.5"
                />
              </>
            ) : null}
            {isHovli ? (
              <>
                <input value={landAreaSotix} onChange={(e) => setLandAreaSotix(e.target.value)} placeholder="Yer maydoni (sotix)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
                <input value={propertyCondition} onChange={(e) => setPropertyCondition(e.target.value)} placeholder="Ta'mir holati" className="rounded-xl border border-gray-200 px-3 py-2.5" />
              </>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <input value={heatingSystem} onChange={(e) => setHeatingSystem(e.target.value)} placeholder="Isitish tizimi" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <input value={docsInfo} onChange={(e) => setDocsInfo(e.target.value)} placeholder="Hujjatlar holati" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={bathroom} onChange={(e) => setBathroom(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Hammom: Bor</option>
                <option value="yoq">Hammom: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={toilet} onChange={(e) => setToilet(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Hojatxona: Bor</option>
                <option value="yoq">Hojatxona: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={gas} onChange={(e) => setGas(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Gaz: Bor</option>
                <option value="yoq">Gaz: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={electricity} onChange={(e) => setElectricity(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Elektr: Bor</option>
                <option value="yoq">Elektr: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={water} onChange={(e) => setWater(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Suv: Bor</option>
                <option value="yoq">Suv: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara || isHovli) ? (
              <select value={sewer} onChange={(e) => setSewer(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Kanalizatsiya: Bor</option>
                <option value="yoq">Kanalizatsiya: Yo'q</option>
              </select>
            ) : null}
            {(isKvartira || isIjara) ? (
              <select value={lift} onChange={(e) => setLift(e.target.value as 'bor' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="bor">Lift: Bor</option>
                <option value="yoq">Lift: Yo'q</option>
              </select>
            ) : null}
            {(isHovli || isKvartira) ? (
              <select value={paymentType} onChange={(e) => setPaymentType(e.target.value as 'naqd' | 'kredit' | 'subsidiya')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="naqd">To'lov turi: Naqd</option>
                <option value="kredit">To'lov turi: Kredit</option>
                <option value="subsidiya">To'lov turi: Subsidiya</option>
              </select>
            ) : null}
            {isHovli ? (
              <select value={mortgage} onChange={(e) => setMortgage(e.target.value as 'ha' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                <option value="yoq">Ipoteka: Yo'q</option>
                <option value="ha">Ipoteka: Bor</option>
              </select>
            ) : null}
            {isHovli && mortgage === 'ha' ? (
              <input value={mortgageTerms} onChange={(e) => setMortgageTerms(e.target.value)} placeholder="Ipoteka shartlari" className="rounded-xl border border-gray-200 px-3 py-2.5 sm:col-span-2" />
            ) : null}
            {isIjara ? (
              <>
                <select value={prepayment} onChange={(e) => setPrepayment(e.target.value as 'ha' | 'yoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                  <option value="yoq">Oldindan to'lov: Yo'q</option>
                  <option value="ha">Oldindan to'lov: Bor</option>
                </select>
                <select value={rentalPeriod} onChange={(e) => setRentalPeriod(e.target.value as 'qisqa' | 'uzoq')} className="rounded-xl border border-gray-200 px-3 py-2.5">
                  <option value="qisqa">Ijara muddati: Qisqa</option>
                  <option value="uzoq">Ijara muddati: Uzoq muddat</option>
                </select>
              </>
            ) : null}
            <input value={phone1} onChange={(e) => setPhone1(e.target.value)} placeholder="Telefon 1 (majburiy)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input value={phone2} onChange={(e) => setPhone2(e.target.value)} placeholder="Telefon 2 (ixtiyoriy)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
            <input value={phone3} onChange={(e) => setPhone3(e.target.value)} placeholder="Telefon 3 (ixtiyoriy)" className="rounded-xl border border-gray-200 px-3 py-2.5" />
          </div>
          <textarea value={amenities} onChange={(e) => setAmenities(e.target.value)} rows={2} placeholder="Qanday qulayliklari bor (lift, parking, internet...)" className="mt-3 w-full rounded-xl border border-gray-200 px-3 py-2.5" />
          <textarea value={extraInfo} onChange={(e) => setExtraInfo(e.target.value)} rows={2} placeholder="Qo'shimcha ma'lumotlar" className="mt-3 w-full rounded-xl border border-gray-200 px-3 py-2.5" />
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Batafsil tavsif" className="mt-3 w-full rounded-xl border border-gray-200 px-3 py-2.5" />

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="rounded-xl border border-dashed border-gray-300 p-3 text-sm text-gray-700">
              E&apos;lon rasmlari (kamida 1 ta, bir nechta)
              <input
                type="file"
                accept="image/*"
                multiple
                className="mt-2 block w-full"
                onChange={(e) => setImages(Array.from(e.target.files ?? []))}
              />
            </label>
            <label className="rounded-xl border border-dashed border-gray-300 p-3 text-sm text-gray-700">
              Chek yuklash (istalgan file/rasm)
              <input
                type="file"
                className="mt-2 block w-full"
                onChange={(e) => setProof(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {err ? <p className="mt-3 text-sm text-red-600">{err}</p> : null}
          {msg ? <p className="mt-3 text-sm text-emerald-700">{msg}</p> : null}

          <button
            onClick={() => void onSubmit()}
            disabled={loading}
            type="button"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#1a73e8] px-5 py-3 font-bold text-white disabled:opacity-60"
          >
            <CreditCard className="size-4.5" />
            {loading ? 'Yuborilmoqda…' : 'Joylash'}
          </button>
          <p className="mt-2 text-xs text-gray-500">
            Admin chekni tekshiradi va 24 soat ichida to&apos;lovli e&apos;lonlar bo&apos;limiga joylaydi.
          </p>
        </div>
      </div>
    </div>
  )
}
