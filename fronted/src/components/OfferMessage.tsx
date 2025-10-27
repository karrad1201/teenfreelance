'use client'

interface OfferMessageProps {
  orderId: number
  offerPrice: number
  senderName: string
  createdAt: string
}

export default function OfferMessage({ orderId, offerPrice, senderName, createdAt }: OfferMessageProps) {
  return (
    <div className="offer-message">
      <div className="offer-header">
        <span className="offer-label">Предложение</span>
        <span className="offer-author">{senderName}</span>
      </div>
      <div className="offer-content">
        <div className="offer-price">{offerPrice.toLocaleString('ru-RU')} ₽</div>
        <div className="offer-date">{new Date(createdAt).toLocaleString('ru-RU')}</div>
      </div>
    </div>
  )
}


