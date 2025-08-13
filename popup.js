function saveSettings() {
	const onlyShowNegativeChanges = document.getElementById('onlyShowNegativeChanges').checked;
	const minimumVolumeRatio = parseFloat(document.getElementById('minimumVolumeRatio').value);
	const minimumPERatio = parseFloat(document.getElementById('minimumPERatio').value);
	const maximumPERatio = parseFloat(document.getElementById('maximumPERatio').value);
	const showNullPERatios = document.getElementById('showNullPERatios').checked;
	const minimumFiftyTwoWeekChange = parseFloat(document.getElementById('minimumFiftyTwoWeekChange').value);

	// Saves filter settings
	chrome.storage.local.set({
		onlyShowNegativeChanges,
		minimumVolumeRatio,
		minimumPERatio,
		maximumPERatio,
		showNullPERatios,
		minimumFiftyTwoWeekChange
	}, () => {
		chrome.tabs.query({
			active: true,
			currentWindow: true
		}, (tabs) => {
			if (tabs[0]?.id) {
				// Updates highlights
				chrome.tabs.sendMessage(tabs[0].id, {
					action: "highlightStocks"
				});
			}
		});
	});
}

document.addEventListener('DOMContentLoaded', () => {
	// Loads filter settings
	chrome.storage.local.get([
		'onlyShowNegativeChanges',
		'minimumVolumeRatio',
		'minimumPERatio',
		'maximumPERatio',
		'showNullPERatios',
		'minimumFiftyTwoWeekChange'
	], (result) => {
		if (result.onlyShowNegativeChanges !== undefined) document.getElementById('onlyShowNegativeChanges').checked = result.onlyShowNegativeChanges;
		if (result.minimumVolumeRatio !== undefined) document.getElementById('minimumVolumeRatio').value = result.minimumVolumeRatio;
		if (result.minimumPERatio !== undefined) document.getElementById('minimumPERatio').value = result.minimumPERatio;
		if (result.maximumPERatio !== undefined) document.getElementById('maximumPERatio').value = result.maximumPERatio;
		if (result.showNullPERatios !== undefined) document.getElementById('showNullPERatios').checked = result.showNullPERatios;
		if (result.minimumFiftyTwoWeekChange !== undefined) document.getElementById('minimumFiftyTwoWeekChange').value = result.minimumFiftyTwoWeekChange;
	});

	// Listens for inputs to save filter settings
	document.querySelectorAll('input').forEach(input => {
		input.addEventListener(input.type === 'checkbox' ? 'change' : 'input', saveSettings);
	});

	const minimumInput = document.getElementById('minimumPERatio');
	const maximumInput = document.getElementById('maximumPERatio');

	// Keeps minimum less than maximum
	minimumInput.addEventListener('blur', () => {
		const minimum = parseFloat(minimumInput.value);
		const maximum = parseFloat(maximumInput.value);

		if (!isNaN(minimum) && !isNaN(maximum) && minimum > maximum) {
			minimumInput.value = maximum;
		}
		saveSettings();
	});

	// Keeps maximum greater than minimum
	maximumInput.addEventListener('blur', () => {
		const minimum = parseFloat(minimumInput.value);
		const maximum = parseFloat(maximumInput.value);

		if (!isNaN(minimum) && !isNaN(maximum) && maximum < minimum) {
			maximumInput.value = minimum;
		}
		saveSettings();
	});
});
