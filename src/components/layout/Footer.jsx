function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <p>&copy; {new Date().getFullYear()} Agile Issue Tracker. All rights reserved. 🚀</p>
        <p style={{ marginTop: "4px", fontSize: "12px", opacity: 0.8 }}>
          Made with ❤️ for Agile Teams | 💻 Developer Dashboard 🛠️
        </p>
      </div>
    </footer>
  );
}

export default Footer;