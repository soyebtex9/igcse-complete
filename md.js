/* Small safe markdown renderer: headings, lists, tables, bold/italic/code, links, quotes, hr */
(function(){
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function inline(s){
  s=esc(s);
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  s=s.replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');
  s=s.replace(/!\[([^\]]*)\]\((data:image\/(?:svg\+xml|png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+)\)/g,'<img src="$2" alt="$1" style="width:100%;max-width:640px;height:auto;display:block;margin:8px auto;background:#fff;border-radius:8px">');
  s=s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  s=s.replace(/(^|\s)(https?:\/\/[^\s<]+)/g,'$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  return s;
}
function isTableRow(l){return /^\s*\|.*\|\s*$/.test(l);}
function cells(l){return l.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());}
window.md2html=function(md){
  if(!md) return '';
  const lines=md.replace(/\r/g,'').split('\n');
  let out='',i=0,list=null;
  function closeList(){if(list){out+='</'+list+'>';list=null;}}
  while(i<lines.length){
    let l=lines[i];
    if(/^\s*$/.test(l)){closeList();i++;continue;}
    if(/^```/.test(l)){closeList();let buf=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))buf.push(lines[i++]);i++;out+='<pre>'+esc(buf.join('\n'))+'</pre>';continue;}
    let h=l.match(/^(#{1,6})\s+(.*)$/);
    if(h){closeList();const lv=Math.min(h[1].length+1,6);out+='<h'+lv+'>'+inline(h[2])+'</h'+lv+'>';i++;continue;}
    if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){closeList();out+='<hr>';i++;continue;}
    if(isTableRow(l)&&i+1<lines.length&&/^\s*\|[\s:|-]+\|\s*$/.test(lines[i+1])){
      closeList();const head=cells(l);i+=2;let rows='';
      while(i<lines.length&&isTableRow(lines[i])){rows+='<tr>'+cells(lines[i]).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';i++;}
      out+='<div class="tblwrap"><table><thead><tr>'+head.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';continue;
    }
    let ul=l.match(/^\s*[-*+]\s+(.*)$/), ol=l.match(/^\s*\d+[.)]\s+(.*)$/);
    if(ul||ol){const t=ul?'ul':'ol';if(list!==t){closeList();out+='<'+t+'>';list=t;}out+='<li>'+inline((ul||ol)[1])+'</li>';i++;continue;}
    if(/^\s*>\s?/.test(l)){closeList();let buf=[];while(i<lines.length&&/^\s*>\s?/.test(lines[i]))buf.push(lines[i++].replace(/^\s*>\s?/,''));out+='<blockquote>'+buf.map(inline).join('<br>')+'</blockquote>';continue;}
    closeList();
    let buf=[l.trim()];i++;
    while(i<lines.length&&!/^\s*$/.test(lines[i])&&!/^(#{1,6})\s/.test(lines[i])&&!/^\s*[-*+]\s/.test(lines[i])&&!/^\s*\d+[.)]\s/.test(lines[i])&&!/^\s*>/.test(lines[i])&&!/^```/.test(lines[i])&&!/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i])&&!isTableRow(lines[i])){buf.push(lines[i].trim());i++;}
    out+='<p>'+inline(buf.join(' '))+'</p>';
  }
  closeList();return out;
};
})();
