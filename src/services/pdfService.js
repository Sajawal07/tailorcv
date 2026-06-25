import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { createRoot } from 'react-dom/client'
import { createElement } from 'react'
import { getTemplateComponent } from '../templates/templateRegistry'
import OriginalDesignRenderer from '../components/resume/OriginalDesignRenderer'
import { structuredToText } from '../utils/resumeStructured'

/**
 * Export resume as PDF from a React component or original design document.
 */
export async function downloadResumePDF(elementOrOptions, filename = 'tailored-resume.pdf') {
  let container

  // Legacy: plain text string
  if (typeof elementOrOptions === 'string') {
    container = document.createElement('div')
    container.style.cssText = `position:fixed;left:-9999px;top:0;width:794px;padding:40px;background:#fff;color:#1a1a1a;font-family:Georgia,serif;font-size:11px;line-height:1.6;white-space:pre-wrap;`
    container.textContent = elementOrOptions
    document.body.appendChild(container)
  } else {
    const { templateId, structuredContent, originalDocument } = elementOrOptions
    container = document.createElement('div')
    container.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;'
    document.body.appendChild(container)

    const root = createRoot(container)
    if (templateId === 'original' && originalDocument) {
      root.render(createElement(OriginalDesignRenderer, { document: originalDocument }))
    } else if (templateId) {
      const Template = getTemplateComponent(templateId)
      root.render(createElement(Template, { data: structuredContent }))
    } else {
      container.textContent = structuredToText(structuredContent)
    }
    await new Promise((r) => setTimeout(r, 300))
  }

  try {
    const canvas = await html2canvas(container, { scale: 2, useCORS: true, backgroundColor: '#ffffff' })
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imgWidth = pageWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width
    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    pdf.save(filename)
  } finally {
    document.body.removeChild(container)
  }
}

export async function copyResumeText(text) {
  await navigator.clipboard.writeText(text)
}
