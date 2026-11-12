Jekyll::Hooks.register :site, :after_init do |site|
  site.collections['artists'] = Jekyll::Collection.new(site, 'artists')
end

Jekyll::Hooks.register :site, :post_read do |site|
  # An artwork may list several authors in `artists` (co-authored works);
  # otherwise its single `artist` is used. `artist` stays the displayed credit.
  # The resolved list is exposed as `artist_list` for the layouts.
  site.collections['artworks'].docs.each do |doc|
    list = doc.data['artists']
    list = [doc.data['artist']] unless list.is_a?(Array) && !list.empty?
    doc.data['artist_list'] = list.compact.map(&:to_s).map(&:strip).reject(&:empty?)
  end

  artists = site.collections['artworks'].docs
                .flat_map { |doc| doc.data['artist_list'] }
                .uniq
                .sort

  artists.each do |artist|
    doc = Jekyll::Document.new(
      File.join(site.source, '_artists', "#{Jekyll::Utils.slugify(artist)}.md"),
      site: site,
      collection: site.collections['artists']
    )
    doc.data.merge!({
      'name'  => artist,
      'slug'   => Jekyll::Utils.slugify(artist),
      'layout' => 'artist'
    })
    site.collections['artists'].docs << doc
  end
end
