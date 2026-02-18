const calculateSLADeadline = (priority) => {
  const now = new Date();
  let hours = 0;

  switch (priority) {
    case 'High':
      hours = 24;
      break;
    case 'Medium':
      hours = 72;
      break;
    case 'Low':
      hours = 120;
      break;
    default:
      hours = 72;
  }

  return new Date(now.getTime() + hours * 60 * 60 * 1000);
};

const checkSLABreach = (slaDeadline) => {
  return new Date() > new Date(slaDeadline);
};

const getSLAStatus = (slaDeadline) => {
  const now = new Date();
  const deadline = new Date(slaDeadline);
  const diff = deadline - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));

  if (diff < 0) return { status: 'breached', hours: Math.abs(hours) };
  if (hours < 6) return { status: 'critical', hours };
  if (hours < 24) return { status: 'warning', hours };
  return { status: 'normal', hours };
};

module.exports = { calculateSLADeadline, checkSLABreach, getSLAStatus };
