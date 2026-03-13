function StatusBanner({ invalidMessage }) {
  if (!invalidMessage) {
    return null;
  }

  return <p className="inline-alert">{invalidMessage}</p>;
}

export default StatusBanner;
