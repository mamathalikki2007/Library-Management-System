import React from 'react';
import { X, QrCode, Barcode, Printer, Download } from 'lucide-react';

const QrModal = ({ book, onClose }) => {
  if (!book) return null;

  const qrUrl = `/api/v1/books/qr/${book.isbn}`;
  const barcodeUrl = `/api/v1/books/barcode/${book.isbn}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(8px)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content glass-card p-4 border-0">
          
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between pb-3 border-bottom border-secondary-subtle">
            <div className="d-flex align-items-center gap-2">
              <QrCode size={24} className="text-primary" />
              <h5 className="modal-title fw-bold">Digital Shelf & Barcode Pass</h5>
            </div>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          {/* Body */}
          <div className="modal-body text-center py-4">
            <h6 className="fw-bold mb-1">{book.title}</h6>
            <p className="text-muted small mb-3">ISBN: <code className="bg-body p-1 rounded">{book.isbn}</code> | Shelf: <span className="fw-bold text-primary">{book.shelfNumber || 'A1-01'}</span></p>

            <div className="row g-3 my-2">
              {/* QR Code Container */}
              <div className="col-6">
                <div className="p-3 bg-white rounded-3 shadow-sm d-inline-block">
                  <img src={qrUrl} alt="Book QR Code" className="img-fluid" style={{ maxWidth: '140px' }} />
                </div>
                <div className="small fw-semibold mt-2 text-muted d-flex align-items-center justify-content-center gap-1">
                  <QrCode size={14} /> Scan Mobile Pass
                </div>
              </div>

              {/* Barcode Container */}
              <div className="col-6 d-flex flex-column align-items-center justify-content-center">
                <div className="p-2 bg-white rounded-3 shadow-sm w-100 text-center">
                  <img src={barcodeUrl} alt="Book Barcode" className="img-fluid" style={{ maxHeight: '70px' }} />
                </div>
                <div className="small fw-semibold mt-2 text-muted d-flex align-items-center justify-content-center gap-1">
                  <Barcode size={14} /> Desk Barcode Tag
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="d-flex align-items-center justify-content-between pt-3 border-top border-secondary-subtle">
            <button onClick={handlePrint} className="btn btn-glass d-flex align-items-center gap-2">
              <Printer size={16} /> Print Tag
            </button>
            <button onClick={onClose} className="btn btn-primary-gradient px-4 fw-semibold">
              Done
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default QrModal;
