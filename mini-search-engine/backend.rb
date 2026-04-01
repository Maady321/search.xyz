require 'webrick'
require 'json'
require 'net/http'
require 'uri'

# ==========================================
# ENVIRONMENT LOADER (Manual Zero-Dep)
# ==========================================
def load_env
  env_path = File.join(File.dirname(__FILE__), '.env')
  return unless File.exist?(env_path)
  File.readlines(env_path).each do |line|
    next if line.strip.empty? || line.start_with?('#')
    key, value = line.split('=', 2)
    ENV[key.strip] = value.strip if key && value
  end
end

load_env
SERPAPI_KEY = ENV['SERPAPI_KEY']
GEMINI_API_KEY = ENV['GEMINI_API_KEY']
PORT = ENV['PORT'] || 8080

# ==========================================
# Google Search Proxy Logic
# ==========================================

class SearchEngine
  def search(query, type = 'all')
    return [] if query.nil? || query.strip.empty?
    
    engine = "google"
    engine = "google_maps" if type == 'maps'
    
    url_string = "https://serpapi.com/search.json?q=#{URI.encode_www_form_component(query)}&api_key=#{SERPAPI_KEY}&engine=#{engine}"
    
    if engine == "google"
      url_string += "&tbm=isch" if type == 'images'
      url_string += "&tbm=vid" if type == 'videos'
    end
    
    url = URI(url_string)

    begin
      response = Net::HTTP.get(url)
      data = JSON.parse(response)
      
      if type == 'maps'
        return [] unless data['local_results']
        return data['local_results'].map do |item|
          {
            type: 'map',
            title: item['title'],
            address: item['address'],
            lat: item.dig('gps_coordinates', 'latitude'),
            lng: item.dig('gps_coordinates', 'longitude'),
            rating: item['rating'],
            thumbnail: item['thumbnail']
          }
        end

      elsif type == 'images'
        return [] unless data['images_results']
        return data['images_results'].map do |item|
          {
            type: 'image',
            title: item['title'],
            url: item['link'],
            thumbnail: item['thumbnail'],
            source: item['source']
          }
        end

      elsif type == 'videos'
        results = data['video_results'] || data['organic_results'] || []
        return results.map do |item|
          {
            type: 'video',
            title: item['title'],
            url: item['link'],
            snippet: item['snippet'],
            thumbnail: item['thumbnail']
          }
        end

      else
        return [] unless data['organic_results']
        return data['organic_results'].map do |item|
          {
            type: 'web',
            title: item['title'],
            url: item['link'],
            snippet: item['snippet']
          }
        end
      end
      
    rescue => e
      puts "Error fetching from SerpAPI: #{e.message}"
      return []
    end
  end
end

class SearchServlet < WEBrick::HTTPServlet::AbstractServlet
  def do_GET(request, response)
    response['Access-Control-Allow-Origin'] = '*' # CORS
    response['Content-Type'] = 'application/json'
    
    query = request.query['q'] || ""
    type = request.query['type'] || 'all'
    
    engine = SearchEngine.new
    results = engine.search(query, type)
    
    response.status = 200
    response.body = { query: query, type: type, count: results.size, results: results }.to_json
  end
end

class AIOverviewServlet < WEBrick::HTTPServlet::AbstractServlet
  def do_GET(request, response)
    response['Access-Control-Allow-Origin'] = '*' # CORS
    response['Content-Type'] = 'application/json'
    
    query = request.query['q'] || ""
    
    if query.strip.empty?
      response.status = 400
      response.body = {}.to_json
      return
    end

    begin
      url = URI("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=#{GEMINI_API_KEY}")
      http = Net::HTTP.new(url.host, url.port)
      http.use_ssl = true
      
      prompt = "You are a helpful AI search assistant like Google SGE. The user searched for '#{query}'. Provide a brief, engaging overview (2-3 sentences). Then, suggest exactly 3 short follow-up search terms. Return ONLY valid JSON matching this exact structure: {\"overview\": \"summary here\", \"suggestions\": [\"term 1\", \"term 2\", \"term 3\"]}"
      
      request_body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3 }
      }
      
      req = Net::HTTP::Post.new(url)
      req['Content-Type'] = 'application/json'
      req.body = request_body.to_json
      
      gemini_response = http.request(req)
      gemini_data = JSON.parse(gemini_response.body)
      
      raw_text = gemini_data.dig('candidates', 0, 'content', 'parts', 0, 'text')
      raw_text = raw_text.gsub(/```json\n?/, '').gsub(/```/, '').strip
      ai_result = JSON.parse(raw_text)
      
      response.status = 200
      response.body = {
        overview: ai_result['overview'] || "Intelligence nodes synchronized.",
        suggestions: ai_result['suggestions'] || ["Decrypt more nodes"]
      }.to_json

    rescue => e
      puts "Gemini API Error: #{e.message}"
      response.status = 200
      response.body = {
        overview: "Interface error detected during synthesis.",
        suggestions: ["Re-scan query"]
      }.to_json
    end
  end
end

# CLI Execution
server = WEBrick::HTTPServer.new(Port: PORT)
server.mount "/api/search", SearchServlet
server.mount "/api/ai_overview", AIOverviewServlet

puts "=================================================="
puts "🚀 ENV-LOADED BACKEND RUNNING ON PORT #{PORT} 🚀"
puts "Supporting Web, Images, Videos, and Maps"
puts "=================================================="

trap('INT') { server.shutdown }
server.start
