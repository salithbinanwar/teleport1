import { QRCodeCanvas } from 'qrcode.react'
import { useEffect, useState } from 'react'
import { FaCircle } from 'react-icons/fa' // Import the FaCircle icon
import { BlinkBlur } from 'react-loading-indicators'
import { getServerBaseUrl } from '../utils/getServerBaseUrl'

const Vault = () => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showQrCodeFor, setShowQrCodeFor] = useState(null) // State to track which file's QR code is shown
  const [serverConnected, setServerConnected] = useState(false)

  useEffect(() => {
    const checkServerConnection = async () => {
      const serverBaseUrl = getServerBaseUrl()
      try {
        const response = await fetch(`${serverBaseUrl}/api/files`)
        setServerConnected(response.ok)
      } catch (error) {
        setServerConnected(false)
      }
    }

    const fetchFiles = async () => {
      const serverBaseUrl = getServerBaseUrl()
      try {
        const response = await fetch(`${serverBaseUrl}/api/files`)
        if (!response.ok) {
          throw new Error('Failed to fetch files')
        }
        const data = await response.json()
        setFiles(data.files)
      } catch (error) {
        setError(error.message)
      } finally {
        setLoading(false)
      }
    }

    fetchFiles()
    checkServerConnection() // Initial check
    const interval = setInterval(checkServerConnection, 5000) // Check every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const isImage = (fileName) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
    const ext = fileName.toLowerCase().substring(fileName.lastIndexOf('.'))
    return imageExtensions.includes(ext)
  }

  const isVideo = (fileName) => {
    const videoExtensions = ['.mp4', '.webm', '.ogg']
    const ext = fileName.toLowerCase().substring(fileName.lastIndexOf('.'))
    return videoExtensions.includes(ext)
  }

  const getFileIcon = (fileName) => {
    const extension = fileName
      .slice(fileName.lastIndexOf('.') + 1)
      .toLowerCase()
    const iconMap = {
      // Image files
      jpg: '📷',
      jpeg: '📷',
      png: '📷',
      gif: '📷',
      bmp: '📷',
      webp: '📷',
      svg: '📷',
      // Document files
      pdf: '📄',
      doc: '📄',
      docx: '📄',
      txt: '📄',
      rtf: '📄',
      // Spreadsheet files
      xls: '📊',
      xlsx: '📊',
      csv: '📊',
      // Presentation files
      ppt: '💻',
      pptx: '💻',
      // Audio files
      mp3: '🎵',
      wav: '🎵',
      ogg: '🎵',
      // Video files
      mp4: '📹',
      avi: '📹',
      mov: '📹',
      mkv: '📹',
      // Compressed files
      zip: '📦',
      rar: '📦',
      '7z': '📦',
      // Code files
      js: '📜',
      jsx: '📜',
      ts: '📜',
      tsx: '📜',
      html: '📜',
      css: '📜',
      json: '📜',
      // Default icon
      default: '📁',
    }
    return iconMap[extension] || iconMap.default
  }

  const truncateFileName = (fileName, maxLength) => {
    if (fileName.length <= maxLength) {
      return fileName
    }
    const extensionIndex = fileName.lastIndexOf('.')
    if (extensionIndex === -1 || extensionIndex < fileName.length - 5) {
      // If no extension or very long extension
      return fileName.substring(0, maxLength - 3) + '...'
    }
    const name = fileName.substring(0, extensionIndex)
    const ext = fileName.substring(extensionIndex)
    const truncatedName = name.substring(0, maxLength - ext.length - 3)
    return truncatedName + '...' + ext
  }

  const [searchTerm, setSearchTerm] = useState('')

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div>
      {loading ? (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex flex-col items-center justify-center p-4 py-32 sm:p-8 md:p-12 lg:p-20">
          <BlinkBlur
            color="#FF2DD1"
            size="medium"
            text=""
            textColor=""
          />
        </div>
      ) : (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex flex-col items-center p-4 py-32 sm:p-8 md:p-12 lg:p-20">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-8 text-center tracking-tight">
            Vault Files
          </h1>
          <div
            className={`flex items-center px-3 py-2 m-3 rounded-full text-sm font-medium ${
              serverConnected
                ? 'bg-green-500/20 text-green-200'
                : 'bg-red-500/20 text-red-200'
            }`}
          >
            <FaCircle
              className={`w-3 h-3 mr-2 animate-pulse ${
                serverConnected ? 'text-green-400' : 'text-red-400'
              }`}
            />
            {serverConnected
              ? 'Server is Connected'
              : 'Server is Not Connected'}
          </div>
          <div className="w-full max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-4xl bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-4 sm:p-6 border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <input
                type="text"
                placeholder="Search files..."
                className="w-full p-3 rounded-lg bg-white/20 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400 mr-4"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {/* Server Connection Status */}
            </div>

            {loading && <p className="text-white text-center">Loading...</p>}
            {error && (
              <p className="text-red-400 text-center">Error: {error}</p>
            )}
            {!loading && !error && (
              <div className="max-h-96 overflow-y-auto custom-scrollbar">
                <ul className="space-y-3 sm:space-y-4">
                  {filteredFiles.map((file) => (
                    <li
                      key={file.name}
                      className="bg-white/10 rounded-lg p-3 sm:p-4 border border-purple-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between"
                    >
                      <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0 mb-2 sm:mb-0">
                        {isImage(file.name) ? (
                          <img
                            src={`${getServerBaseUrl()}${file.url}`}
                            alt={file.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-md flex-shrink-0"
                          />
                        ) : isVideo(file.name) ? (
                          <video
                            src={`${getServerBaseUrl()}${file.url}`}
                            className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-md flex-shrink-0"
                          />
                        ) : (
                          <div className="text-2xl">
                            {getFileIcon(file.name)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm sm:text-base truncate">
                            {truncateFileName(file.name, 25)}
                          </p>
                          <p className="text-purple-200 text-xs sm:text-sm">
                            {formatFileSize(file.size)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 sm:space-x-4">
                        <button
                          onClick={() =>
                            setShowQrCodeFor(
                              showQrCodeFor === file.name ? null : file.name,
                            )
                          }
                          className="text-purple-300 hover:text-purple-200 transition-colors text-sm sm:text-base flex-shrink-0"
                          title="Toggle QR Code"
                        >
                          <svg
                            className="w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 4v.01M12 8v.01M12 12v.01M12 16v.01M12 20v.01M4 12h.01M8 12h.01M16 12h.01M20 12h.01M4 4h.01M4 20h.01M20 4h.01M20 20h.01M8 4h.01M16 4h.01M8 20h.01M16 20h.01"
                            />
                          </svg>
                        </button>
                        <a
                          href={`${getServerBaseUrl()}${file.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-300 hover:text-purple-200 transition-colors text-sm sm:text-base flex-shrink-0 px-4"
                        >
                          Download
                        </a>
                      </div>
                      {showQrCodeFor === file.name && (
                        <div className="mt-2 sm:mt-0 p-2 bg-white rounded-lg shadow-lg">
                          <QRCodeCanvas
                            value={`${getServerBaseUrl()}${file.url}`}
                            size={128}
                            level="H"
                          />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Vault
