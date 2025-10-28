import React from 'react'
import { resolveProductImage } from '../lib/images'

interface RemoteImageProps {
  productId: string
  productName: string
  src?: string
  className?: string
  width?: number
  height?: number
}

export const RemoteImage: React.FC<RemoteImageProps> = ({ productId, productName, src, className, width = 600, height = 600 }) => {
  const [imgSrc, setImgSrc] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(false)

  React.useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(false)
    resolveProductImage(productId, productName, src)
  .then((url: string) => {
        if (!mounted) return
        setImgSrc(url)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [productId, productName, src])

  const placeholder = `https://placehold.co/${width}x${height}?text=${encodeURIComponent(productName)}`

  return (
    <div className={`relative overflow-hidden ${className || ''}`} style={{ aspectRatio: `${width} / ${height}` }}>
      {loading && (
        <div className="absolute inset-0 bg-gray-100 animate-pulse" />
      )}
      <img
        src={error ? placeholder : imgSrc || placeholder}
        alt={productName}
        width={width}
        height={height}
        decoding="async"
        loading="lazy"
        className="object-cover w-full h-full"
        onError={() => setError(true)}
      />
    </div>
  )
}
