Pod::Spec.new do |s|
  s.name = 'HomelabTrust'
  s.version = '1.0.0'
  s.summary = 'Local HTTPS transport for the homelab remote'
  s.homepage = 'https://github.com/Mosmain/homelab-remote'
  s.license = { :type => 'Private' }
  s.author = 'Homelab'
  s.source = { :path => '.' }
  s.platform = :ios, '16.4'
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Security'
  s.source_files = '*.swift'
end
