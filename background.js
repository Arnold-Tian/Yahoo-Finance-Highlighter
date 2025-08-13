chrome.action.onClicked.addListener((tab) => {
	// Opens extension popup if current tab's URL is valid
	if (tab.url.startsWith("https://finance.yahoo.com/markets/stocks/")) {
		chrome.action.setPopup({
			tabId: tab.id,
			popup: "popup.html"
		}, () => {
			chrome.action.openPopup();
		});
	} else {
		chrome.tabs.create({
			url: "https://finance.yahoo.com/markets/stocks/losers/"
		});
	}
});