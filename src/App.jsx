import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import portal from '../src/images/portal.gif'
import { getServerBaseUrl } from './utils/getServerBaseUrl'

const App = () => {
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles([...e.dataTransfer.files])
      setUploadStatus(null)
    }
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles([...e.target.files])
      setUploadStatus(null)
    }
  }

  const [uploadProgress, setUploadProgress] = useState(0)

  const handleUpload = async () => {
    if (files.length === 0) return

    setUploading(true)
    setUploadStatus(null)
    setUploadProgress(0)

    const formData = new FormData()
    files.forEach((file) => {
      formData.append('file', file)
    })

    const serverBaseUrl = getServerBaseUrl()

    try {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${serverBaseUrl}/api/upload`)

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentCompleted = Math.round(
            (event.loaded * 100) / event.total,
          )
          setUploadProgress(percentCompleted)
        }
      }

      xhr.onload = () => {
        setUploading(false)
        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText)
          setUploadStatus({
            type: 'success',
            message: `✓ ${data.message}`,
          })
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
        } else {
          const data = JSON.parse(xhr.responseText)
          setUploadStatus({
            type: 'error',
            message: `✗ Upload failed: ${data.error || 'Unknown error'}`,
          })
        }
      }

      xhr.onerror = () => {
        setUploading(false)
        setUploadStatus({
          type: 'error',
          message: '✗ Upload failed. Please make sure the server is running.',
        })
      }

      xhr.send(formData)
    } catch (error) {
      setUploading(false)
      setUploadStatus({
        type: 'error',
        message: '✗ Upload failed. Please make sure the server is running.',
      })
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header with Portal GIF */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-40 w-40 mb-4 rounded-full overflow-hidden shadow-2xl border-4 border-purple-400 animate-pulse">
            <img
              className="w-full h-full object-cover"
              src={portal}
              alt="Teleport Portal"
            />
          </div>
          <h1 className="text-5xl font-bold text-white mb-2 text-center tracking-tight">
            Teleport
          </h1>
          <p className="text-purple-200 text-lg text-center">
            Upload files to your personal vault
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/20">
          {/* Drag & Drop Area */}
          <div
            className={`relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ${
              dragActive
                ? 'border-purple-400 bg-purple-500/20 scale-105'
                : 'border-purple-300/50 bg-white/5 hover:border-purple-400 hover:bg-white/10'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
              multiple
            />

            <label
              htmlFor="file-upload"
              className="flex flex-col items-center justify-center cursor-pointer"
            >
              <svg
                className="w-16 h-16 text-purple-300 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="text-xl text-white font-semibold mb-2">
                {dragActive
                  ? 'Drop your file here'
                  : 'Choose a file or drag it here'}
              </p>
              <p className="text-purple-200 text-sm">
                Click to browse or drag and drop
              </p>
            </label>
          </div>
          {/* Selected Files Info */}
          {files.length > 0 && (
            <div className="mt-6 bg-white/10 rounded-lg p-4 border border-purple-300/30 max-h-48 overflow-y-auto">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between mb-2"
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <svg
                      className="w-10 h-10 text-purple-300 flex-shrink-0"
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
                      <p className="text-white font-medium truncate">
                        {file.name}
                      </p>
                      <p className="text-purple-200 text-sm">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const newFiles = [...files]
                      newFiles.splice(index, 1)
                      setFiles(newFiles)
                      setUploadStatus(null)
                      if (fileInputRef.current) {
                        fileInputRef.current.value = ''
                      }
                    }}
                    className="ml-4 text-red-400 hover:text-red-300 transition-colors flex-shrink-0"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={files.length === 0 || uploading}
            className={`w-full mt-6 py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-300 ${
              files.length === 0 || uploading
                ? 'bg-gray-500 cursor-not-allowed text-gray-300'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            }`}
          >
            {uploading ? (
              <span className="flex items-center justify-center">
                <svg
                  className="animate-spin h-5 w-5 mr-3"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Uploading... {uploadProgress}%
              </span>
            ) : (
              'Upload to Vault'
            )}
          </button>

          {/* Progress Bar */}
          {uploading && (
            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700 mt-4">
              <div
                className="bg-purple-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}

          {/* Status Message */}
          {uploadStatus && (
            <div
              className={`mt-4 p-4 rounded-lg ${
                uploadStatus.type === 'success'
                  ? 'bg-green-500/20 border border-green-400/50 text-green-200'
                  : 'bg-red-500/20 border border-red-400/50 text-red-200'
              }`}
            >
              <p className="font-medium">{uploadStatus.message}</p>
            </div>
          )}
          {/* View Files Button */}
          <div className="mt-6 text-center">
            <Link
              to="/vault"
              className="inline-flex items-center text-white hover:text-purple-200 transition-colors font-medium"
            >
              <div className="p-2 border-2 rounded-md flex items-center">
                {' '}
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                  />
                </svg>
                View Files{' '}
                <svg
                  className="w-4 h-4 ml-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
