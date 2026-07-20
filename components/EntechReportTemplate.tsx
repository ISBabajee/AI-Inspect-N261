import React from 'react';
import { InspectionRecord } from '../types';

interface EntechReportTemplateProps {
  inspection: InspectionRecord;
  pageNumber?: number;
}

const EntechReportTemplate: React.FC<EntechReportTemplateProps> = ({ inspection, pageNumber }) => {
  const analysisOutput = inspection.analysisOutput;
  const derivedData = analysisOutput?.derivedData || [];

  let calculatedAmbientTemp = inspection.ambientTemp;
  if (calculatedAmbientTemp === null || calculatedAmbientTemp === undefined) {
      if (analysisOutput?.calculatedAmbientTemp !== undefined && analysisOutput?.calculatedAmbientTemp !== null) {
          calculatedAmbientTemp = analysisOutput.calculatedAmbientTemp;
      } else {
          const minScaleData = derivedData.find(d => /min/i.test(d.parameter) && /scale/i.test(d.parameter));
          if (minScaleData) {
              const val = parseFloat(minScaleData.value);
              if (!isNaN(val)) calculatedAmbientTemp = Math.round(val);
          } else {
              const minTempData = derivedData.find(d => /min/i.test(d.parameter) && /temp/i.test(d.parameter));
              if (minTempData) {
                  const val = parseFloat(minTempData.value);
                  if (!isNaN(val)) calculatedAmbientTemp = Math.round(val);
              }
          }
      }
  }

  const priorityCodeStr = analysisOutput?.repairPriorityCode || inspection.operationPriority;

  // Parse measurements (Sp1, Sp2, Bx1, etc.)
  const measurements = derivedData.filter(d => 
    /^(Sp\d*|Bx\d*|El\d*|Dt\d*|Delta\s*T|Temp|Spot|Point|Area|Box|Line|Max|Min|Avg)/i.test(d.parameter)
  );
  
  // Try to find specific delta T
  const deltaT = measurements.find(m => /Dt1|Delta T/i.test(m.parameter))?.value || 'N/A';

  const dateOfStudy = new Date(inspection.createdAt).toLocaleDateString('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  }).replace(/\//g, '-');

  return (
    <div className="bg-white p-6 print:p-0 max-w-4xl mx-auto flex flex-col relative box-border" style={{ pageBreakInside: 'avoid', minHeight: '90vh' }}>
      {/* Header Info */}
      <div className="word-export-hidden" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9pt', color: '#6b7280', marginBottom: '16px' }}>
        <span>NAFA Entech Solutionz</span>
        <span>Thermal Analysis Report - NAFA Entech Solutionz</span>
      </div>

      <div className="word-export-hidden" style={{ textAlign: 'center', marginBottom: '24px' }}>
        <div style={{ fontSize: '28pt', fontWeight: 'bold', color: '#000000', margin: 0, fontFamily: 'Arial, sans-serif' }}>
          EN<span style={{ color: '#F97316' }}>TECH</span> SYSTEMS
        </div>
      </div>

      {/* Summary Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '12px', fontSize: '9pt' }}>
        <tbody>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold', width: '33%' }}>Date of Study</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{dateOfStudy}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Location</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{inspection.clientName}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Floor Name</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{inspection.location}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Panel Details</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{inspection.component || '-'}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Equipment details</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{inspection.machineDetails || '-'}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Image No</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{inspection.jobIdReference || inspection.id.slice(0, 4)}</td>
          </tr>
          <tr>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Ambient Temperature</td>
            <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{calculatedAmbientTemp !== null && calculatedAmbientTemp !== undefined ? `${calculatedAmbientTemp} °C` : '-'}</td>
          </tr>
        </tbody>
      </table>

      {/* Images Section using Table for MS Word Support */}
      <table width="100%" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '16px', tableLayout: 'fixed' }}>
        <tbody>
          <tr>
            <td width="50%" style={{ width: '50%', border: '1px solid #0f172a', padding: '0', verticalAlign: 'middle', textAlign: 'center' }}>
              {inspection.irImageBase64 ? (
                <img src={`data:image/jpeg;base64,${inspection.irImageBase64}`} alt="IR Image" width="400" height="300" style={{ display: 'block', margin: '0 auto', width: '100%', height: 'auto', maxHeight: '300px', objectFit: 'contain' }} />
              ) : (
                <div style={{ backgroundColor: '#f3f4f6', width: '100%', height: '225px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#9ca3af', fontSize: '9pt' }}>No IR Image</span>
                </div>
              )}
            </td>
            <td width="50%" style={{ width: '50%', border: '1px solid #0f172a', padding: '0', verticalAlign: 'middle', textAlign: 'center' }}>
              {inspection.dsImageBase64 ? (
                <img src={`data:image/jpeg;base64,${inspection.dsImageBase64}`} alt="Digital Image" width="400" height="300" style={{ display: 'block', margin: '0 auto', width: '100%', height: 'auto', maxHeight: '300px', objectFit: 'contain' }} />
              ) : (
                <div style={{ backgroundColor: '#f3f4f6', width: '100%', height: '225px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#9ca3af', fontSize: '9pt' }}>No Digital Image</span>
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Measurements */}
      <div style={{ marginBottom: '8px' }}>
        <h3 style={{ fontSize: '10pt', fontWeight: 'bold', color: '#1e293b', marginBottom: '4px', marginTop: 0 }}>Measurements:</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', textAlign: 'left' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #0f172a', padding: '4px', width: '33%', fontWeight: 'bold' }}>Image Point</th>
              <th style={{ border: '1px solid #0f172a', padding: '4px', width: '33%', fontWeight: 'bold' }}>Image Point Temperature</th>
              <th style={{ border: '1px solid #0f172a', padding: '4px', width: '34%', fontWeight: 'bold' }}>Image Point Temperature Difference with Ambient</th>
            </tr>
          </thead>
          <tbody>
            {measurements.length > 0 ? measurements.map((m, idx) => {
              const tempMatch = m.value.match(/[\d.]+/);
              const temp = tempMatch ? parseFloat(tempMatch[0]) : null;
              let diff = '-';
              if (temp !== null && calculatedAmbientTemp !== null && calculatedAmbientTemp !== undefined) {
                diff = (temp - calculatedAmbientTemp).toFixed(1);
              }
              return (
                <tr key={idx}>
                  <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{m.parameter}</td>
                  <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{m.value}</td>
                  <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{diff}</td>
                </tr>
              );
            }) : (
              <tr>
                <td style={{ border: '1px solid #0f172a', padding: '4px' }}>-</td>
                <td style={{ border: '1px solid #0f172a', padding: '4px' }}>-</td>
                <td style={{ border: '1px solid #0f172a', padding: '4px' }}>-</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Analysis and Recommended Action */}
      <div style={{ marginBottom: '8px' }}>
        <h3 style={{ fontSize: '10pt', fontWeight: 'bold', color: '#1e293b', marginBottom: '4px', marginTop: 0 }}>Analysis and Recommended Action:</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9pt', marginBottom: '8px' }}>
          <tbody>
            <tr>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold', width: '33%' }}>Fault and Cause</td>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>
                {inspection.problemRootCause || inspection.problemAnomaly || '-'}
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Recommendation</td>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>
                {inspection.problemRemedial || '-'}
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Repair Priority Code-</td>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold', ...getPriorityStyle(priorityCodeStr), WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                {getPriorityCode(priorityCodeStr)}
              </td>
            </tr>
            <tr>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px', fontWeight: 'bold' }}>Delta T (Dt1)</td>
              <td style={{ border: '1px solid #0f172a', padding: '2px 4px' }}>{deltaT}</td>
            </tr>
          </tbody>
        </table>

        {analysisOutput?.findings && analysisOutput.findings.length > 0 && (
          <div style={{ marginTop: '8px' }}>
             <h4 style={{ fontSize: '9pt', fontWeight: 'bold', color: '#1e293b', marginBottom: '4px', marginTop: 0 }}>Detailed Findings:</h4>
             <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8pt', textAlign: 'left' }}>
               <thead>
                 <tr>
                   <th style={{ border: '1px solid #0f172a', padding: '4px', fontWeight: 'bold' }}>Category</th>
                   <th style={{ border: '1px solid #0f172a', padding: '4px', fontWeight: 'bold' }}>Finding</th>
                   <th style={{ border: '1px solid #0f172a', padding: '4px', fontWeight: 'bold' }}>Details</th>
                   <th style={{ border: '1px solid #0f172a', padding: '4px', fontWeight: 'bold' }}>Recommendation</th>
                 </tr>
               </thead>
               <tbody>
                 {analysisOutput.findings.map((f, idx) => (
                   <tr key={idx}>
                     <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{f.category || '-'}</td>
                     <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{f.finding || '-'}</td>
                     <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{f.details || '-'}</td>
                     <td style={{ border: '1px solid #0f172a', padding: '4px' }}>{f.recommendation || '-'}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        )}

        {(inspection.technicianNotes || inspection.adminNotes) && (
          <div style={{ marginTop: '8px', fontSize: '9pt' }}>
             {inspection.technicianNotes && (
                 <div style={{ marginBottom: '4px' }}>
                    <span style={{ fontWeight: 'bold' }}>Engineer Notes: </span>
                    <span style={{ whiteSpace: 'pre-wrap' }}>{inspection.technicianNotes}</span>
                 </div>
             )}
             {inspection.adminNotes && (
                 <div>
                    <span style={{ fontWeight: 'bold' }}>Admin Comments: </span>
                    <span style={{ whiteSpace: 'pre-wrap' }}>{inspection.adminNotes}</span>
                 </div>
             )}
          </div>
        )}
      </div>

      <div style={{ marginTop: 'auto' }}>
        {/* Footer Address */}
        <div className="word-export-hidden" style={{ textAlign: 'center', fontSize: '8pt', color: '#6b7280', paddingTop: '16px', paddingBottom: '32px' }}>
          A-3/C-67, Ravi Park, Jagtap Nagar, Wanowrie, Pune 411040. Mobile no 09822964552
        </div>

        {/* Page Footer */}
        <div className="word-export-hidden" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9pt', color: '#6b7280', borderTop: '1px solid #e5e7eb', paddingTop: '8px' }}>
          <span>Confidential - NAFA Entech Solutionz</span>
          <span>Page {pageNumber || ''}</span>
        </div>
      </div>
    </div>
  );
};

function getPriorityCode(priority?: string): string {
  if (!priority) return '-';
  const p = priority.toLowerCase();
  if (p.includes('critical') || p.includes('high') || p === '1' || p.includes('immediate')) return 'D';
  if (p.includes('medium') || p === '2' || p.includes('urgent')) return 'C'; 
  if (p === '3' || p.includes('routine')) return 'B';
  if (p.includes('low') || p === '4' || p.includes('monitor')) return 'A';
  return priority; // Fallback
}

function getPriorityStyle(priority?: string): React.CSSProperties {
    if (!priority) return {};
    const p = priority.toLowerCase();
    const code = getPriorityCode(priority);
    if (code === 'D') return { backgroundColor: '#dc2626', color: 'white' };
    if (code === 'C') return { backgroundColor: '#facc15', color: 'black' };
    if (code === 'B') return { backgroundColor: '#3b82f6', color: 'white' };
    if (code === 'A') return { backgroundColor: '#16a34a', color: 'white' };
    return {};
}

export default EntechReportTemplate;

