import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import AllTools from './pages/AllTools'
import Pricing from './pages/Pricing'
import About from './pages/About'
import QRCodeGenerator from './pages/QRCodeGenerator'
import PasswordGenerator from './pages/PasswordGenerator'
import ColorPalette from './pages/ColorPalette'
import TextCounter from './pages/TextCounter'
import JsonFormatter from './pages/JsonFormatter'
import Base64Converter from './pages/Base64Converter'
import LoremIpsum from './pages/LoremIpsum'
import UnitConverter from './pages/UnitConverter'
import ImageCompressor from './pages/ImageCompressor'
import CaseConverter from './pages/CaseConverter'
import HashGenerator from './pages/HashGenerator'
import UUIDGenerator from './pages/UUIDGenerator'
import CsvJsonConverter from './pages/CsvJsonConverter'
import MarkdownHtmlConverter from './pages/MarkdownHtmlConverter'
import SlugGenerator from './pages/SlugGenerator'
import UrlEncoder from './pages/UrlEncoder'
import TimestampConverter from './pages/TimestampConverter'
import DiffChecker from './pages/DiffChecker'
import NumberBaseConverter from './pages/NumberBaseConverter'
import ImageToPdf from './pages/ImageToPdf'
import WordToPdf from './pages/WordToPdf'
import PdfToWord from './pages/PdfToWord'
import ExcelToPdf from './pages/ExcelToPdf'
import MergePdf from './pages/MergePdf'
import CompressPdf from './pages/CompressPdf'
import ProtectPdf from './pages/ProtectPdf'
import UnlockPdf from './pages/UnlockPdf'
import SplitPdf from './pages/SplitPdf'
import PdfToJpg from './pages/PdfToJpg'
import RotatePdf from './pages/RotatePdf'
import WatermarkPdf from './pages/WatermarkPdf'
import CropPdf from './pages/CropPdf'
import PageNumbersPdf from './pages/PageNumbersPdf'
import PdfToPowerpoint from './pages/PdfToPowerpoint'
import PdfToExcel from './pages/PdfToExcel'
import OrganizePdf from './pages/OrganizePdf'
import SignPdf from './pages/SignPdf'
import RepairPdf from './pages/RepairPdf'
import RedactPdf from './pages/RedactPdf'
import OcrPdf from './pages/OcrPdf'
import ComparePdf from './pages/ComparePdf'
import ScanPdf from './pages/ScanPdf'
import PowerpointToPdf from './pages/PowerpointToPdf'
import HtmlToPdf from './pages/HtmlToPdf'
import PdfToPdfA from './pages/PdfToPdfA'
import TranslatePdf from './pages/TranslatePdf'
import EditPdf from './pages/EditPdf'
import AdminDashboard from './pages/AdminDashboard'
import PingMonitor from './pages/PingMonitor'
import DnsLookup from './pages/DnsLookup'
import ProjectGenerator from './pages/ProjectGenerator'
import JwtDecoder from './pages/JwtDecoder'
import SqlFormatter from './pages/SqlFormatter'
import CronGenerator from './pages/CronGenerator'
import DummyDataGenerator from './pages/DummyDataGenerator'
import GlassmorphismGenerator from './pages/GlassmorphismGenerator'
import CurlConverter from './pages/CurlConverter'

function App() {
  useEffect(() => {
    // Track site visits except admin pages
    if (window.location.pathname !== '/admin') {
      const API_URL = import.meta.env.VITE_API_URL || 'https://f7ac-113-212-162-99.ngrok-free.app';
      fetch(`${API_URL}/analytics/visit`, { method: 'POST', body: '{}' }).catch(err => console.log('Analytics disabled or error', err));
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tools" element={<AllTools />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="about" element={<About />} />
          <Route path="qr-code" element={<QRCodeGenerator />} />
          <Route path="password" element={<PasswordGenerator />} />
          <Route path="color-palette" element={<ColorPalette />} />
          <Route path="text-counter" element={<TextCounter />} />
          <Route path="json-formatter" element={<JsonFormatter />} />
          <Route path="base64" element={<Base64Converter />} />
          <Route path="lorem-ipsum" element={<LoremIpsum />} />
          <Route path="unit-converter" element={<UnitConverter />} />
          <Route path="image-compressor" element={<ImageCompressor />} />
          <Route path="case-converter" element={<CaseConverter />} />
          <Route path="hash-generator" element={<HashGenerator />} />
          <Route path="uuid-generator" element={<UUIDGenerator />} />
          <Route path="csv-json" element={<CsvJsonConverter />} />
          <Route path="markdown-html" element={<MarkdownHtmlConverter />} />
          <Route path="slug-generator" element={<SlugGenerator />} />
          <Route path="url-encoder" element={<UrlEncoder />} />
          <Route path="timestamp" element={<TimestampConverter />} />
          <Route path="diff-checker" element={<DiffChecker />} />
          <Route path="number-base" element={<NumberBaseConverter />} />
          <Route path="image-to-pdf" element={<ImageToPdf />} />
          <Route path="word-to-pdf" element={<WordToPdf />} />
          <Route path="pdf-to-word" element={<PdfToWord />} />
          <Route path="merge-pdf" element={<MergePdf />} />
          <Route path="compress-pdf" element={<CompressPdf />} />
          <Route path="protect-pdf" element={<ProtectPdf />} />
          <Route path="unlock-pdf" element={<UnlockPdf />} />
          <Route path="split-pdf" element={<SplitPdf />} />
          <Route path="pdf-to-jpg" element={<PdfToJpg />} />
          <Route path="rotate-pdf" element={<RotatePdf />} />
          <Route path="watermark-pdf" element={<WatermarkPdf />} />
          <Route path="crop-pdf" element={<CropPdf />} />
          <Route path="page-numbers-pdf" element={<PageNumbersPdf />} />
          <Route path="pdf-to-powerpoint" element={<PdfToPowerpoint />} />
          <Route path="pdf-to-excel" element={<PdfToExcel />} />
          <Route path="organize-pdf" element={<OrganizePdf />} />
          <Route path="sign-pdf" element={<SignPdf />} />
          <Route path="repair-pdf" element={<RepairPdf />} />
          <Route path="redact-pdf" element={<RedactPdf />} />
          <Route path="ocr-pdf" element={<OcrPdf />} />
          <Route path="compare-pdf" element={<ComparePdf />} />
          <Route path="excel-to-pdf" element={<ExcelToPdf />} />
          <Route path="scan-to-pdf" element={<ScanPdf />} />
          <Route path="powerpoint-to-pdf" element={<PowerpointToPdf />} />
          <Route path="html-to-pdf" element={<HtmlToPdf />} />
          <Route path="pdf-to-pdfa" element={<PdfToPdfA />} />
          <Route path="translate-pdf" element={<TranslatePdf />} />
          <Route path="edit-pdf" element={<EditPdf />} />
          <Route path="ping-monitor" element={<PingMonitor />} />
          <Route path="dns-lookup" element={<DnsLookup />} />
          <Route path="project-generator" element={<ProjectGenerator />} />
          <Route path="jwt-decoder" element={<JwtDecoder />} />
          <Route path="sql-formatter" element={<SqlFormatter />} />
          <Route path="cron-generator" element={<CronGenerator />} />
          <Route path="dummy-data-generator" element={<DummyDataGenerator />} />
          <Route path="glassmorphism-generator" element={<GlassmorphismGenerator />} />
          <Route path="curl-converter" element={<CurlConverter />} />
          <Route path="admin" element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
