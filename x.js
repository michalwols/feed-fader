
let newSeenTweetUrls


function processTweets(tweets) {
  for (const tweet of tweets) {
    const url = tweet.querySelector('time').parentNode.pathname;
    if (localStorage.getItem(url)) {
      if (!newSeenTweetUrls.has(url)) {
        tweet.classList.add('seen-tweet')
      }
    } else {
      newSeenTweetUrls.add(url)
      localStorage.setItem(url, Date.now() / 1000)
    }
  }
}

function handleNewTweets(mutationsList, observer) {
  const tweets = []
  for (let mutation of mutationsList) {
    if (mutation.type === 'childList') {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE ) {
          tweets.push(...node.querySelectorAll('[data-testid="tweet"]'))
        }
      })
    }
  }
  if (tweets.length > 0) {
    processTweets(tweets)
  }
}


window.addEventListener('load', () => {
  newSeenTweetUrls = new Set();
  setTimeout(() => {
    processTweets(document.querySelectorAll('[data-testid="tweet"]'));
  }, 8000)


  const observer = new MutationObserver(handleNewTweets);
  observer.observe(document.body, { childList: true, subtree: true });
})