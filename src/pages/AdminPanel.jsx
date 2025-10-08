import { useEffect, useState } from 'react'

const getServerBaseUrl = () => {
  const hostname = window.location.hostname
  const port = 3000 // Server port
  return `http://${hostname}:${port}`
}

const AdminPanel = () => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [deleteStatus, setDeleteStatus] = useState(null)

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

  useEffect(() => {
    fetchFiles()
  }, [])

  const handleDelete = async (fileName) => {
    const serverBaseUrl = getServerBaseUrl()
    setDeleteStatus(null)
    if (window.confirm(`Are you sure you want to delete ${fileName}?`)) {
      try {
        const response = await fetch(
          `${serverBaseUrl}/api/delete/${fileName}`,
          {
            method: 'DELETE',
          },
        )

        const data = await response.json()

        if (response.ok) {
          setDeleteStatus({ type: 'success', message: data.message })
          fetchFiles() // Refresh the file list
        } else {
          setDeleteStatus({
            type: 'error',
            message: `Deletion failed: ${data.error}`,
          })
        }
      } catch (error) {
        setDeleteStatus({
          type: 'error',
          message: `Deletion failed: ${error.message}`,
        })
      }
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const truncateFileName = (fileName, maxLength) => {
    if (fileName.length <= maxLength) {
      return fileName
    }
    const extensionIndex = fileName.lastIndexOf('.')
    if (extensionIndex === -1 || extensionIndex < fileName.length - 5) {
      return fileName.substring(0, maxLength - 3) + '...'
    }
    const name = fileName.substring(0, extensionIndex)
    const ext = fileName.substring(extensionIndex)
    const truncatedName = name.substring(0, maxLength - ext.length - 3)
    return truncatedName + '...' + ext
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex flex-col items-center p-4 sm:p-8 md:p-12 lg:p-20">
      <h1 className="text-4xl sm:text-5xl font-bold text-white mb-8 text-center tracking-tight">
        Admin Panel
      </h1>
      <div className="w-full max-w-xs sm:max-w-md md:max-w-2xl lg:max-w-4xl bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-4 sm:p-6 border border-white/20">
        {loading && <p className="text-white text-center">Loading...</p>}
        {error && <p className="text-red-400 text-center">Error: {error}</p>}
        {deleteStatus && (
          <div
            className={`mt-4 p-4 rounded-lg ${
              deleteStatus.type === 'success'
                ? 'bg-green-500/20 border border-green-400/50 text-green-200'
                : 'bg-red-500/20 border border-red-400/50 text-red-200'
            }`}
          >
            <p className="font-medium">{deleteStatus.message}</p>
          </div>
        )}
        {!loading && !error && (
          <ul className="space-y-3 sm:space-y-4">
            {files.map((file) => (
              <li
                key={file.name}
                className="bg-white/10 rounded-lg p-3 sm:p-4 border border-purple-300/30 flex flex-col sm:flex-row items-start sm:items-center justify-between"
              >
                <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0 mb-2 sm:mb-0">
                  <svg
                    className="w-7 h-7 sm:w-8 sm:h-8 text-purple-300 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium text-sm sm:text-base truncate">
                      {truncateFileName(file.name, 25)}
                    </p>
                    <p className="text-purple-200 text-xs sm:text-sm">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(file.name)}
                  className="ml-auto sm:ml-0 bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded-lg text-xs sm:text-sm transition-colors flex-shrink-0"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
