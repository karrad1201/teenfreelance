'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer style={footerStyle}>
      <div style={footerContentStyle}>
        <div style={footerSectionStyle}>
          <h3 style={headingStyle}>Сделано при поддержке</h3>
          <p style={textStyle}>ГБУДО ЦРТ Калининского района</p>
        </div>
        
        <div style={footerSectionStyle}>
          <h3 style={headingStyle}>Контакты</h3>
          <p style={textStyle}>Email: info@teenfreelance.ru</p>
        </div>
        
        <div style={footerSectionStyle}>
          <h3 style={headingStyle}>Соцсети</h3>
          <div style={socialIconsStyle}>
            <a href="#" style={socialIconStyle}>VK</a>
            <a href="#" style={socialIconStyle}>TG</a>
          </div>
        </div>
      </div>
      
      <div style={footerBottomStyle}>
        <p style={copyrightStyle}>&copy; 2025 TeenFreelance.</p>
      </div>

      <style jsx>{`
        .social-icon:hover {
          background: #1ed760;
          color: #000000;
        }
      `}</style>
    </footer>
  )
}

// Inline стили
const footerStyle = {
  background: '#000000',
  color: 'white',
  marginTop: 'auto',
  borderTop: '1px solid #333',
  width: '100%',
  flexShrink: 0
}

const footerContentStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '3rem 2rem 2rem',
  display: 'grid',
  gridTemplateColumns: '1fr 1fr 1fr',
  gap: '2rem'
}

const footerSectionStyle = {
  textAlign: 'center' as const
}

const headingStyle = {
  color: '#1ed760',
  marginBottom: '1rem',
  fontSize: '1.2rem',
  margin: '0 0 1rem 0'
}

const textStyle = {
  color: '#cccccc',
  margin: '0.5rem 0',
  lineHeight: '1.5'
}

const socialIconsStyle = {
  display: 'flex',
  gap: '1rem',
  justifyContent: 'center',
  marginTop: '0.5rem'
}

const socialIconStyle = {
  background: '#333',
  color: 'white',
  padding: '0.5rem 1rem',
  borderRadius: '8px',
  textDecoration: 'none',
  transition: 'all 0.3s ease',
  fontWeight: '600' as const
}

const footerBottomStyle = {
  borderTop: '1px solid #333',
  padding: '1.5rem 2rem',
  textAlign: 'center' as const
}

const copyrightStyle = {
  color: '#888',
  margin: '0',
  fontSize: '0.9rem'
}