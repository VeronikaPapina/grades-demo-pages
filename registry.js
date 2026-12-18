(() => {
  registry.classList.add('registry');
  registry.append(document.querySelector('#grades').content.cloneNode(true));
  // Локальные синтетические фото, две сетки с разной высотой рядов.
  window.gradePortrait = (id,more=false) => {
    const index=Grades.people[id].photoIndex;
    const row=Math.floor(index/8);
    const size=index===null?122:[182,182,182,158,143,127][row];
    const x=index===null?(id%12)*128+3:(index%8)*192+(192-size)/2;
    const y=index===null?Math.floor(id/12)*128+3:[95,287,478,659,817,958][row]-size/2;
    const source=index===null?'employee-portraits.png':'employee-women.png';
    return `<svg aria-hidden="true" viewBox="${x} ${y} ${size} ${size}" overflow="hidden">
      <image href="${source}" width="1536" height="1024"/>
      ${more?`<g transform="translate(${x} ${y}) scale(${size/122})"><rect width="122" height="122" fill="#12172355"/>
        <g fill="white"><circle cx="39" cy="61" r="4"/><circle cx="61" cy="61" r="4"/><circle cx="83" cy="61" r="4"/></g></g>`:''}
    </svg>`;
  };
})();
