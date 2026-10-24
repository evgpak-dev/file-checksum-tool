const selectBtn = document.querySelector('#select-btn')
const resultCard = document.querySelector('#result-card')
const loader = document.querySelector('#loader')

const fileNameEl = document.querySelector('#file-name')
const fileSizeEl = document.querySelector('#file-size')
const filePathEl = document.querySelector('#file-path')
const hashResultEl = document.querySelector('#hash-result')
const copyBtn = document.querySelector('#copy-btn')

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

selectBtn.addEventListener('click', async () => {
  try {
    loader.classList.remove('hidden')
    resultCard.classList.add('hidden')
    selectBtn.disabled = true

    const result = await window.api.selectAndHashFile()

    if (result) {
      fileNameEl.textContent = result.fileName
      fileSizeEl.textContent = formatBytes(result.fileSize)
      filePathEl.textContent = result.filePath
      hashResultEl.textContent = result.hash
      resultCard.classList.remove('hidden')
    }
  } catch (err) {
    alert(`Error calculating hash: ${err}`)
  } finally {
    loader.classList.add('hidden')
    selectBtn.disabled = false
  }
})

copyBtn.addEventListener('click', async () => {
  const hash = hashResultEl.textContent
  if (!hash || hash === '-') return

  await navigator.clipboard.writeText(hash)
  copyBtn.textContent = 'Copied!'
  setTimeout(() => {
    copyBtn.textContent = 'Copy'
  }, 1500)
})
