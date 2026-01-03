
import { useMemo, useState } from 'react';
import styles from './SecurityPanel.module.css';
import jsPDF from 'jspdf';
import { FiInfo, FiAlertTriangle, FiAlertOctagon, FiShield, FiChevronDown } from 'react-icons/fi';

// -------------------------------
// Severity mapping helper
// -------------------------------
const getSeverityDetails = (severity) => {
  const lower = severity?.toLowerCase() || '';

  switch (lower) {
    case 'high':
    case 'critical':
      return {
        icon: <FiAlertOctagon className={`${styles.icon} ${styles.high}`} />,
        className: styles.high,
        text: 'High Severity',
      };

    case 'medium':
      return {
        icon: <FiAlertTriangle className={`${styles.icon} ${styles.medium}`} />,
        className: styles.medium,
        text: 'Medium Severity',
      };

    case 'low':
      return {
        icon: <FiShield className={`${styles.icon} ${styles.low}`} />,
        className: styles.low,
        text: 'Low Severity',
      };

    default:
      return {
        icon: <FiInfo className={`${styles.icon} ${styles.info}`} />,
        className: styles.info,
        text: 'Informational',
      };
  }
};

export default function SecurityPanel({ data }) {
  const [expandedLine, setExpandedLine] = useState(null);

  const normalizeSeverity = (sev) => {
    const lower = sev?.toLowerCase() || '';
    if (lower === 'critical' || lower === 'high') return 'high';
    if (lower === 'medium') return 'medium';
    if (lower === 'low') return 'low';
    return 'info';
  };

  const validData = useMemo(() => {
    if (!data || data.length === 0) return [];
    return data.filter(
      (item) =>
        item.name?.trim() &&
        item.severity?.trim() &&
        item.description?.trim() &&
        item.recommendation?.trim()
    );
  }, [data]);

  const severityCounts = useMemo(() => {
    return validData.reduce(
      (acc, item) => {
        const sev = normalizeSeverity(item.severity);
        acc[sev] = (acc[sev] || 0) + 1;
        return acc;
      },
      { high: 0, medium: 0, low: 0, info: 0 }
    );
  }, [validData]);

  const isEmpty = !data || data.length === 0;

  // -------------------------------
  // PDF Download
  // -------------------------------
  const handleDownloadPDF = () => {
    const doc = new jsPDF({ lineHeight: 1.4 });
    let y = 20;

    validData.forEach((item) => {
      const severity = item.severity.toLowerCase();

      const colors = {
        high: [230, 57, 70],
        critical: [200, 0, 0],
        medium: [252, 186, 3],
        low: [34, 139, 34],
        info: [70, 130, 180],
      };

      const rgb = colors[severity] || colors.info;

      // Background title bar
      doc.setFillColor(...rgb);
      doc.rect(10, y - 10, 190, 10, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(`Line ${item.lineNumber}: ${item.name}`, 15, y - 3);

      y += 8;

      // Reset styling
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "bold");
      doc.text(`Severity: ${item.severity}`, 10, y);

      y += 8;

      doc.setFont("helvetica", "normal");

      doc.text("Description:", 10, y);
      y += 6;

      const descLines = doc.splitTextToSize(item.description, 180);
      doc.text(descLines, 10, y);
      y += descLines.length * 6 + 6;

      doc.text("Recommendation:", 10, y);
      y += 6;

      const recLines = doc.splitTextToSize(item.recommendation, 180);
      doc.text(recLines, 10, y);
      y += recLines.length * 6 + 12;

      // New page if overflow
      if (y > 260) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save("ScanReport.pdf");
  };

  // -------------------------------
  // Render Panel
  // -------------------------------
  if (isEmpty) {
    return (
      <div className={`${styles.panel} ${styles.waitingPanel}`}>
        <h2>Awaiting Scan</h2>
        <p>Paste or upload a Solidity contract to begin analysis.</p>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <div className={styles.panelTitle}>Scan Results</div>
          <div className={styles.panelSubtitle}>Findings grouped by severity</div>
        </div>
        {validData.length > 0 && (
          <button onClick={handleDownloadPDF} className={styles.downloadButton}>
            Export report
          </button>
        )}
      </div>

      <div className={styles.summaryRow}>
        {[
          { key: 'high', label: 'High', count: severityCounts.high },
          { key: 'medium', label: 'Medium', count: severityCounts.medium },
          { key: 'low', label: 'Low', count: severityCounts.low },
          { key: 'info', label: 'Info', count: severityCounts.info },
        ].map((card) => (
          <div key={card.key} className={`${styles.summaryCard} ${styles[`chip-${card.key}`]}`}>
            <div className={styles.summaryLabel}>{card.label}</div>
            <div className={styles.summaryCount}>{card.count}</div>
          </div>
        ))}
      </div>

      <div className={styles.panelContent}>
        {validData.map((item) => {
          const sev = normalizeSeverity(item.severity);
          const isOpen = expandedLine === item.lineNumber;
          return (
            <div key={item.lineNumber} className={styles.resultItem}>
              <button
                className={styles.resultHeader}
                onClick={() => setExpandedLine(isOpen ? null : item.lineNumber)}
              >
                <div className={styles.headerLeft}>
                  <span className={`${styles.severityChip} ${styles[`chip-${sev}`]}`}>
                    {getSeverityDetails(sev).text}
                  </span>
                  <span className={styles.resultName}>Line {item.lineNumber}: {item.name}</span>
                </div>
                <div className={styles.headerRight}>
                  <span className={styles.lineMeta}>{item.severity}</span>
                  <FiChevronDown
                    className={styles.chevron}
                    data-open={isOpen}
                  />
                </div>
              </button>

              {isOpen && (
                <div className={styles.body}>
                  <div className={styles.section}>
                    <div className={styles.sectionTitle}>Description</div>
                    <p className={styles.sectionContent}>{item.description}</p>
                  </div>
                  <div className={styles.section}>
                    <div className={styles.sectionTitle}>Recommendation</div>
                    <p className={styles.sectionContent}>{item.recommendation}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
