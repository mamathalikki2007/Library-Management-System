import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="glass-card p-3 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="skeleton rounded-3 mb-3" style={{ height: '200px' }}></div>
        <div className="skeleton rounded-2 mb-2" style={{ width: '40%', height: '18px' }}></div>
        <div className="skeleton rounded-2 mb-2" style={{ width: '90%', height: '22px' }}></div>
        <div className="skeleton rounded-2 mb-3" style={{ width: '60%', height: '16px' }}></div>
      </div>
      <div className="d-flex justify-content-between pt-2">
        <div className="skeleton rounded-2" style={{ width: '35%', height: '32px' }}></div>
        <div className="skeleton rounded-2" style={{ width: '40%', height: '32px' }}></div>
      </div>
    </div>
  );
};

export default SkeletonCard;
