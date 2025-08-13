function highlightStocks(settings) {
	const stocks = document.querySelectorAll('table tbody tr');

	for (const stock of stocks) {
		// Extracts 52 Week Change %
		const fiftyTwoWeekChangeElement = stock.querySelector('fin-streamer[data-field="fiftyTwoWeekChangePercent"]');
		const fiftyTwoWeekChange = parseFloat(fiftyTwoWeekChangeElement?.textContent?.replace('%', '')) || NaN;

		// Extracts P/E Ratio
		let PERatio = NaN;
		const PERatioElement = fiftyTwoWeekChangeElement?.parentElement?.previousElementSibling;
		if (PERatioElement) {
			const PERatioText = PERatioElement.textContent.trim().replace(/,/g, '');
			PERatio = parseFloat(PERatioText);
		}

		// Extracts Volume
		const volumeElement = stock.querySelector('fin-streamer[data-field="regularMarketVolume"]');
		const volume = parseFloat(volumeElement?.getAttribute('data-value')) || NaN;

		// Extracts Average Volume
		let averageVolume = NaN;
		const averageVolumeElement = volumeElement?.parentElement?.nextElementSibling;
		if (averageVolumeElement) {
			const averageVolumeText = averageVolumeElement.textContent.trim();
			const multiplier = averageVolumeText.endsWith('M') ? 1_000_000 : 1;
			averageVolume = parseFloat(averageVolumeText.replace(/,/g, '').replace(/[^\d.]/g, '')) * multiplier;
		}

		// Extracts Change %
		const changeElement = stock.querySelector('fin-streamer[data-field="regularMarketChangePercent"]');
		const change = parseFloat(changeElement?.getAttribute('data-value')) || NaN;

		// Applies filter settings
		const changeValid = !isNaN(change) && (!settings.onlyShowNegativeChanges || change < 0);
		const PERatioValid = (settings.showNullPERatios && isNaN(PERatio)) || (!isNaN(PERatio) && PERatio >= settings.minimumPERatio && PERatio <= settings.maximumPERatio);
		const volumeValid = !isNaN(volume) && !isNaN(averageVolume) && (volume >= averageVolume * settings.minimumVolumeRatio);
		const fiftyTwoWeekChangeValid = !isNaN(fiftyTwoWeekChange) && fiftyTwoWeekChange >= settings.minimumFiftyTwoWeekChange;

		// Updates highlights
		if (changeValid && volumeValid && PERatioValid && fiftyTwoWeekChangeValid) {
			stock.style.backgroundColor = 'rgba(0, 255, 0, 0.1)';
		} else {
			stock.style.backgroundColor = '';
		}
	}
}

// Listens for table updates to load and apply filter settings
const observer = new MutationObserver(() =>
	chrome.storage.local.get([
		'onlyShowNegativeChanges',
		'minimumVolumeRatio',
		'minimumPERatio',
		'maximumPERatio',
		'showNullPERatios',
		'minimumFiftyTwoWeekChange'
	], settings => settings.minimumPERatio !== undefined && highlightStocks(settings))
);

// Observes table for updates
const tryObserveTable = () => {
	const table = document.querySelector('table tbody');
	if (table) observer.observe(table, {
		childList: true,
		subtree: true
	});
};

// Loads and applies filter settings
chrome.storage.local.get([
	'onlyShowNegativeChanges',
	'minimumVolumeRatio',
	'minimumPERatio',
	'maximumPERatio',
	'showNullPERatios',
	'minimumFiftyTwoWeekChange'
], (settings) => {
	if (settings.minimumPERatio !== undefined) {
		highlightStocks(settings);
		tryObserveTable();
	}
});

// Listens for requests to load and apply filter settings
chrome.runtime.onMessage.addListener((message) => {
	if (message.action === "highlightStocks") {
		chrome.storage.local.get([
			'onlyShowNegativeChanges',
			'minimumVolumeRatio',
			'minimumPERatio',
			'maximumPERatio',
			'showNullPERatios',
			'minimumFiftyTwoWeekChange'
		], settings => {
			if (settings.minimumPERatio !== undefined) highlightStocks(settings);
		});
	}
});
