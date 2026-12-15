// The flat-green estimate before break and cup interaction, at default sensitivity.
// See PuttCalibrationStore.AnchorRollFeet and PuttSpeedModel.PredictCalibratedFeet.
const speed = document.querySelector('#speed');
const track = document.querySelector('.track');
const result = document.querySelector('#result');
const percentage = document.querySelector('#percentage');

function showPace() {
  const roll = 17 * (speed.valueAsNumber / 100) ** 2;
  const offset = roll - 15;
  const finish = Math.abs(offset) < 0.05
    ? 'at the hole'
    : Math.abs(offset).toFixed(1) + (offset < 0 ? ' ft short' : ' ft past');
  track.style.setProperty('--roll', (roll / 30 * 100) + '%');
  percentage.textContent = speed.value + '%';
  speed.setAttribute('aria-valuetext', speed.value + '% of your calibrated stroke speed');
  result.value = roll.toFixed(1) + ' ft of roll · ' + finish;
}

speed.addEventListener('input', showPace);
document.querySelector('#reset').addEventListener('click', () => {
  speed.value = '100';
  showPace();
});
document.querySelector('#controls').hidden = false;
showPace();
