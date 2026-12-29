-- Formules des essais : écrites telles quelles dans la page, puis affichées par la copie de MathJax
-- hébergée sur le site (assets/vendor/mathjax). Sans ce filtre, Quarto appelle des services externes.
local function esc(s) return (s:gsub('&', '&amp;'):gsub('<', '&lt;'):gsub('>', '&gt;')) end
function Math(m)
  -- dans \text{}, MathJax affiche « \_ » tel quel : on garde le seul trait bas
  m.text = m.text:gsub('\\text(%b{})', function(t) return '\\text' .. t:gsub('\\_', '_') end)
  if m.mathtype == 'DisplayMath' then
    return pandoc.RawInline('html', '<span class="math display">\\[' .. esc(m.text) .. '\\]</span>')
  end
  return pandoc.RawInline('html', '<span class="math inline">\\(' .. esc(m.text) .. '\\)</span>')
end
